/*
    How to set up environment variables:
    1. Create a file in the root folder (next to server.js) named '.env'
    2. Paste the following and replace the placeholders:

    EMAIL_USER=youremail@gmail.com
    EMAIL_PASS=aaaa aaaa aaaa aaaa
    SESSION_SECRET='any_long_random_secret_string'

    Notes:
    - Do NOT put quotes around EMAIL_USER or EMAIL_PASS.
    - DO wrap SESSION_SECRET in single quotes '...' in case it contains any special characters.
    - EMAIL_PASS must be a Google App Password (myaccount.google.com/apppasswords), not your normal Gmail password.
*/

require('dotenv').config();

const express = require('express');
const session = require('express-session');
const rateLimit = require('express-rate-limit');
const DataModule = require("./datamodule");
const { sendEmail } = require('./mailer');
const crypto = require('crypto');

const app = express();
const port = 3000;
const DM = new DataModule({});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: false // HTTPS szerveren ez legyen true
    }
}));

const pendingRegistrations = new Map();
const registrationStatuses = new Map();
const passwordResetTokens = new Map();

function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[char]));
}

function cleanupExpiredRegistrations() {
    const now = Date.now();
    
    for (const [token, entry] of pendingRegistrations.entries()) {
        if (now > entry.expiresAt) pendingRegistrations.delete(token);
    }
    
    for (const [id, entry] of registrationStatuses.entries()) {
        if (now > entry.expiresAt) registrationStatuses.delete(id);
    }
}

function cleanupExpiredResetTokens() {
    const now = Date.now();
    
    for (const [token, entry] of passwordResetTokens.entries()) {
        if (now > entry.expiresAt) passwordResetTokens.delete(token);
    }
}

// a header-ök kikapcsolva, hogy a szerver ne adja vissza, hogy mennyi próba van összesen, mennyi van hátra és mikor jár le az idő
function createAuthLimiter(message) {
    return rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 5,
        standardHeaders: false,
        legacyHeaders: false,
        message: { message }
    });
}

const loginLimiter = createAuthLimiter("Túl sok sikertelen bejelentkezési kísérlet. Kérjük, próbálja meg később.");
const registerLimiter = createAuthLimiter("Túl sok regisztrációs kísérlet történt erről a hálózatról. Kérjük, próbálja meg később.");
const forgotPasswordLimiter = createAuthLimiter("Túl sok jelszó-visszaállítási kísérlet. Kérjük, próbálja meg később.");

function sendMessage(res, status, message) {
    return res.status(status).json({ message });
}

// A next() engedi tovább a kérést a tényleges végpontra (GET/POST) — ha nem jut el idáig, az már nem fut le.
function requireLogin(req, res, next) {
    if (!req.session.userId) {
        return sendMessage(res, 401, "A művelethez be kell jelentkezned!");
    }
    next();
}

function validatePassword(password) {
    const jelszoRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{10,}$/;
    if (typeof password !== 'string' || !jelszoRegex.test(password)) {
        return "A jelszónak legalább 10 karakterből kell állnia, és tartalmaznia kell kisbetűt, nagybetűt, számot és speciális karaktert!";
    }
    return null;
}

function validateContactInfo(data) {
    const { email, telefonszam, lakcim, iranyitoszam, varos, orszag } = data || {};

    if (
        typeof email !== 'string' || !email.trim() ||
        !telefonszam || !String(telefonszam).trim() ||
        typeof lakcim !== 'string' || !lakcim.trim() ||
        !iranyitoszam ||
        typeof varos !== 'string' || !varos.trim() ||
        typeof orszag !== 'string' || !orszag.trim()
    ) {
        return "Minden mező kitöltése kötelező!";
    }

    if (!/^[a-z0-9._-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)) {
        return "Érvénytelen e-mail cím! Csak kisbetűket, számokat, illetve kötőjelet, pontot vagy aláhúzást tartalmazhat.";
    }

    const cleanPhone = String(telefonszam).replace(/\D/g, '');
    if (cleanPhone.length !== 11 || (!cleanPhone.startsWith('06') && !cleanPhone.startsWith('36'))) {
        return "A telefonszámnak 11 számjegyűnek kell lennie és '06' vagy '36'-tal kell kezdődnie!";
    }

    const zip = Number(iranyitoszam);
    if (!Number.isInteger(zip) || zip < 1000 || zip > 9999) {
        return "Az irányítószámnak 4 számjegyűnek kell lennie (1000–9999)!";
    }

    if (email.length > 50 || lakcim.length > 40 || varos.length > 30 || orszag.length > 30) {
        return "Egyes mezők túllépik a megengedett maximális hosszt!";
    }

    return null;
}

function validateProfileUpdate(data) {
    const contactError = validateContactInfo(data);
    if (contactError) {
        return contactError;
    }

    const { jelszo } = data || {};
    if (jelszo && String(jelszo).trim().length > 0) {
        const passwordError = validatePassword(jelszo);
        if (passwordError) {
            return passwordError;
        }
    }

    return null;
}

function validateRegistration(data) {
    const { jelszo, vezeteknev, keresztnev, szuletesiIdo, szerepkor } = data || {};

    if (!jelszo || !vezeteknev || !keresztnev || !szuletesiIdo || !szerepkor) {
        return "Minden mező kitöltése kötelező!";
    }

    const contactError = validateContactInfo(data);
    if (contactError) {
        return contactError;
    }

    if (szerepkor !== 'diak' && szerepkor !== 'tanar') {
        return "A szerepkör csak 'diak' vagy 'tanar' lehet!";
    }

    const passwordError = validatePassword(jelszo);
    if (passwordError) {
        return passwordError;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(szuletesiIdo) || isNaN(Date.parse(szuletesiIdo)) || new Date(szuletesiIdo) > new Date()) {
        return "Érvénytelen születési idő (ÉÉÉÉ-HH-NN formátum szükséges, és nem lehet jövőbeli dátum)!";
    }

    if (vezeteknev.length > 30 || keresztnev.length > 30) {
        return "Egyes mezők túllépik a megengedett maximális hosszt!";
    }

    // minden rendben
    return null;
}

function parseArticleId(rawId) {
    const id = Number(rawId);
    return Number.isInteger(id) && id > 0 ? id : null;
}

function validateArticle(data) {
    const { cim, tartalom } = data || {};

    if (typeof cim !== 'string' || !cim.trim() || typeof tartalom !== 'string' || !tartalom.trim()) {
        return "A cím és a tartalom kitöltése kötelező!";
    }

    if (cim.trim().length > 128) {
        return "A cím nem lehet hosszabb 128 karakternél!";
    }

    if (tartalom.trim().length > 10000) {
        return "A tartalom nem lehet hosszabb 10 000 karakternél!";
    }

    return null;
}

function canUserModifyArticle(req, authorId) {
    // a Boolean azért kell hogy ne legyen undefined és ez miatt visszatudjon adni vagy igazat vagy hamisat
    const isOwner = Boolean(req.session.userId) && Number(authorId) === Number(req.session.userId);
    const isAdmin = req.session.role === 'admin';
    return isOwner || isAdmin;
}

async function verifyArticlePermission(req, res, articleId) {
    const { rows } = await DM.runQuery(
        'SELECT FelhasznaloId FROM cikkek WHERE Id = ?',
        [articleId]
    );

    if (!rows || rows.length === 0) {
        sendMessage(res, 404, "A cikk nem található.");
        return false;
    }

    if (!canUserModifyArticle(req, rows[0].FelhasznaloId)) {
        sendMessage(res, 403, "Nincs jogosultságod ehhez a művelethez!");
        return false;
    }

    return true;
}

app.post('/api/auth/register', registerLimiter, async (req, res) => {
    const validationError = validateRegistration(req.body || {});
    if (validationError) {
        return sendMessage(res, 400, validationError);
    }

    const {
        email, jelszo, vezeteknev, keresztnev, telefonszam, szuletesiIdo, lakcim,
        iranyitoszam, varos, orszag, szerepkor, vegzesEve, szakId
    } = req.body;

    const cleanPhone = String(telefonszam).replace(/\D/g, '');

    try {
        cleanupExpiredRegistrations();

        const { rows } = await DM.runQuery('SELECT Id FROM szemely WHERE Email = ?', [email]);
        if (rows.length > 0) {
            return sendMessage(res, 409, "Ez az email cím már regisztrálva van!");
        }

        const passwordHash = await DataModule.generatePasswordHash(jelszo);
        
        // if there is already a pending request with the same email then we delete the old one
        // (while the frontend makes this impossible, someone can still poke at the server from the outside)
        for (const [oldToken, entry] of pendingRegistrations.entries()) {
            if (entry.email === email) {
                pendingRegistrations.delete(oldToken);
                registrationStatuses.delete(entry.statusId);
            }
        }

        const token = crypto.randomBytes(32).toString('hex');
        const statusId = crypto.randomBytes(16).toString('hex');
        const expiresAt = Date.now() + 30 * 60 * 1000; // 30 perc

        pendingRegistrations.set(token, {
            szerepkor,
            vezeteknev,
            keresztnev,
            email,
            cleanPhone,
            passwordHash,
            szuletesiIdo,
            lakcim,
            iranyitoszam,
            varos,
            orszag,
            vegzesEve: vegzesEve ?? null,
            szakId: szakId ?? null,
            statusId,
            expiresAt
        });

        registrationStatuses.set(statusId, {
            status: 'pending',
            expiresAt
        });

        const baseUrl = `${req.protocol}://${req.get('host')}`;
        const verifyUrl = `${baseUrl}/api/auth/verify-email?token=${token}`;

        try {
            await sendEmail(
                email,
                "E-mail-cím megerősítése – Csány Alumni",
                `
                    <h2>Tisztelt ${escapeHtml(vezeteknev)} ${escapeHtml(keresztnev)}!</h2>
                    <p>Köszönjük a regisztrációját a Csány Alumni oldalra.</p>
                    <p>Kérjük, kattintson az alábbi linkre az e-mail-címe megerősítéséhez (30 percig érvényes):</p>
                    <p><a href="${verifyUrl}" style="display:inline-block;padding:10px 18px;background:#12CC8E;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:bold;">Regisztráció megerősítése</a></p>
                    <p>Ha a gomb nem működik, másolja be ezt a linket a böngészőjébe:<br>${verifyUrl}</p>
                `
            );
        } catch (mailErr) {
            pendingRegistrations.delete(token);
            registrationStatuses.delete(statusId);
            throw mailErr;
        }

        res.status(201).json({
            message: "Megerősítő e-mailt küldtünk! Kattints az e-mailben lévő linkre a regisztráció véglegesítéséhez.",
            email: email,
            statusId: statusId
        });
    } catch (err) {
        console.error("Registration error:", err);
        sendMessage(res, 500, "Szerverhiba történt a regisztráció során.");
    }
});

app.get('/api/auth/verify-email', async (req, res) => {
    const token = req.query.token;
    const pending = typeof token === 'string' ? pendingRegistrations.get(token) : null;

    if (!pending) {
        return res.redirect('/verifyEmailPage/verifyEmailPage.html?status=invalid');
    }
    
    pendingRegistrations.delete(token);

    if (Date.now() > pending.expiresAt) {
        registrationStatuses.set(pending.statusId, {
            status: 'expired',
            expiresAt: Date.now() + 5 * 60 * 1000
        });
        return res.redirect('/verifyEmailPage/verifyEmailPage.html?status=expired');
    }

    try {
        const { rows } = await DM.runQuery('SELECT Id FROM szemely WHERE Email = ?', [pending.email]);
        if (rows.length > 0) {
            registrationStatuses.set(pending.statusId, {
                status: 'already_exists',
                expiresAt: Date.now() + 5 * 60 * 1000
            });
            return res.redirect('/verifyEmailPage/verifyEmailPage.html?status=already_exists');
        }

        const sql = `
            INSERT INTO szemely (
                Aktiv, Szerepkor, Vezeteknev, Keresztnev, Email,
                Telefonszam, Jelszo, SzuletesiIdo, Lakcim, Iranyitoszam,
                Varos, Orszag, VegzesEve, ProfilkepId, SzakId, OsztalyId
            ) VALUES (
                0, ?, ?, ?, ?,
                ?, ?, ?, ?, ?,
                ?, ?, ?, 0, ?, NULL
            )
        `;

        const params = [
            pending.szerepkor, pending.vezeteknev, pending.keresztnev, pending.email,
            pending.cleanPhone, pending.passwordHash, pending.szuletesiIdo, pending.lakcim, pending.iranyitoszam,
            pending.varos, pending.orszag, pending.vegzesEve, pending.szakId
        ];

        const insertUserResult = await DM.runExecute(sql, params, req);
        const newUserId = insertUserResult.rows.insertId;

        const privatSql = `
            INSERT INTO privatadatok (
                FelhasznaloId, EmailPublikus, TelefonszamPublikus,
                LakcimPublikus, IranyitoszamPublikus, VarosPublikus
            ) VALUES (?, 0, 0, 0, 0, 0)
        `;

        await DM.runExecute(privatSql, [newUserId], req);

        registrationStatuses.set(pending.statusId, {
            status: 'verified',
            expiresAt: Date.now() + 5 * 60 * 1000
        });

        res.redirect('/verifyEmailPage/verifyEmailPage.html?status=success');
    } catch (err) {
        console.error("Email verification error:", err);
        res.redirect('/verifyEmailPage/verifyEmailPage.html?status=error');
    }
});

app.get('/api/auth/register-status', (req, res) => {
    const statusId = req.query.id;
    const entry = typeof statusId === 'string' ? registrationStatuses.get(statusId) : null;

    if (!entry) {
        return res.json({ status: 'invalid' });
    }

    if (Date.now() > entry.expiresAt) {
        registrationStatuses.delete(statusId);
        return res.json({ status: 'expired' });
    }

    if (entry.status === 'verified') {
        registrationStatuses.delete(statusId);
        return res.json({ status: 'verified' });
    }

    res.json({ status: entry.status });
});

app.post('/api/auth/login', loginLimiter, async (req, res) => {
    const { email, jelszo, rememberMe } = req.body || {};

    if (!email || !jelszo) {
        return res.status(400).json({
            valid: false,
            message: "Email és jelszó szükséges!"
        });
    }

    try {
        const { rows } = await DM.runQuery(
            'SELECT Id, Jelszo, Aktiv, Szerepkor FROM szemely WHERE Email = ?',
            [email]
        );
        const user = rows?.[0];

        const isValidUser = user && await DataModule.verifyPassword(user.Jelszo, jelszo);

        if (!isValidUser) {
            return res.status(401).json({
                valid: false,
                message: "Hibás email cím vagy jelszó!"
            });
        }

        if (user.Aktiv !== 1) {
            return res.status(403).json({
                valid: false,
                message: "A fiók még nem aktív. Kérjük, várja meg az adminisztrátori jóváhagyást!"
            });
        }

        req.session.regenerate((err) => {
            if (err) {
                console.error("Session regenerate error:", err);
                return res.status(500).json({
                    valid: false,
                    message: "Szerverhiba történt a bejelentkezés során."
                });
            }

            if (rememberMe === true) {
                req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000; // 30 nap
            } else {
                req.session.cookie.expires = false; // böngésző bezárásakor nem jár le
            }

            req.session.userId = user.Id;
            req.session.role = user.Szerepkor;

            res.json({
                valid: true,
                message: "Sikeres bejelentkezés!",
                role: user.Szerepkor
            });
        });
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({
            valid: false,
            message: "Szerverhiba: " + err.message
        });
    }
});

app.post('/api/auth/forgot-password', forgotPasswordLimiter, async (req, res) => {
    const { email } = req.body || {};

    if (typeof email !== 'string' || !email.trim()) {
        return sendMessage(res, 400, "Kérjük, adja meg az e-mail-címét!");
    }

    const cleanEmail = email.trim();
    const message = "Ha létezik aktív fiók ezzel az e-mail-címmel, elküldtük a jelszó-visszaállító linket.";

    try {
        cleanupExpiredResetTokens();

        const { rows } = await DM.runQuery(
            'SELECT Id, Vezeteknev, Keresztnev, Email, Aktiv FROM szemely WHERE Email = ?',
            [cleanEmail]
        );

        const user = rows?.[0];
        if (!user || user.Aktiv !== 1) {
            return sendMessage(res, 200, message);
        }
        
        for (const [oldToken, entry] of passwordResetTokens.entries()) {
            if (entry.userId === user.Id) passwordResetTokens.delete(oldToken);
        }

        const token = crypto.randomBytes(32).toString('hex');
        const expiresAt = Date.now() + 30 * 60 * 1000; // 30 perc

        passwordResetTokens.set(token, {
            userId: user.Id,
            expiresAt
        });

        const baseUrl = `${req.protocol}://${req.get('host')}`;
        const resetUrl = `${baseUrl}/resetPasswordPage/resetPasswordPage.html?token=${token}`;

        try {
            await sendEmail(
                user.Email,
                "Jelszó visszaállítása – Csány Alumni",
                `
                    <h2>Tisztelt ${escapeHtml(user.Vezeteknev)} ${escapeHtml(user.Keresztnev)}!</h2>
                    <p>Jelszó-visszaállítási kérelmet kaptunk a Csány Alumni fiókjához.</p>
                    <p>Kérjük, kattintson az alábbi linkre az új jelszó beállításához (30 percig érvényes):</p>
                    <p><a href="${resetUrl}" style="display:inline-block;padding:10px 18px;background:#12CC8E;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:bold;">Új jelszó beállítása</a></p>
                    <p>Ha nem Ön kérte a jelszó visszaállítását, kérjük, hagyja figyelmen kívül ezt a levelet.</p>
                    <p>Ha a gomb nem működik, másolja be ezt a linket a böngészőjébe:<br>${resetUrl}</p>
                `
            );
        } catch (mailErr) {
            passwordResetTokens.delete(token);
            throw mailErr;
        }

        sendMessage(res, 200, message);
    } catch (err) {
        console.error("Forgot password error:", err);
        sendMessage(res, 500, "Szerverhiba történt a kérés feldolgozása során.");
    }
});

app.get('/api/auth/verify-reset-token', (req, res) => {
    const token = req.query.token;
    const entry = typeof token === 'string' ? passwordResetTokens.get(token) : null;

    if (!entry || Date.now() > entry.expiresAt) {
        if (entry)
            passwordResetTokens.delete(token);
        
        return sendMessage(res, 400, "A jelszó-visszaállító link érvénytelen vagy lejárt.");
    }

    res.json({ valid: true });
});

app.post('/api/auth/reset-password', async (req, res) => {
    const { token, jelszo } = req.body || {};

    if (typeof token !== 'string' || !token) {
        return sendMessage(res, 400, "Hiányzó vagy érvénytelen visszaállító token!");
    }

    const entry = passwordResetTokens.get(token);
    if (!entry || Date.now() > entry.expiresAt) {
        if (entry)
            passwordResetTokens.delete(token);
        
        return sendMessage(res, 400, "A visszaállító link érvénytelen vagy lejárt. Kérjük, igényeljen újat!");
    }
    
    const passwordError = validatePassword(jelszo);
    if (passwordError) {
        return sendMessage(res, 400, passwordError);
    }

    try {
        const { rows } = await DM.runQuery('SELECT Aktiv FROM szemely WHERE Id = ?', [entry.userId]);
        
        if (!rows || rows.length === 0 || rows[0].Aktiv !== 1) {
            passwordResetTokens.delete(token);
            return sendMessage(res, 403, "A fiók nem aktív vagy nem található.");
        }

        const passwordHash = await DataModule.generatePasswordHash(jelszo);
        await DM.runExecute('UPDATE szemely SET Jelszo = ? WHERE Id = ?', [passwordHash, entry.userId], req);

        passwordResetTokens.delete(token);
        sendMessage(res, 200, "A jelszó sikeresen megváltoztatva! Átirányítás a bejelentkezéshez...");
    } catch (err) {
        console.error("Reset password error:", err);
        sendMessage(res, 500, "Szerverhiba történt a jelszó mentése során.");
    }
});

app.get('/api/get/szakok', async (req, res) => {
    try {
        const { rows } = await DM.runQuery('SELECT Id, Nev FROM szakok ORDER BY Nev');
        res.json({ rows });
    } catch (err) {
        console.error("Hiba a szakok lekérésekor:", err);
        sendMessage(res, 500, "Nem sikerült betölteni a szakokat.");
    }
});

// Felhasználók lekérdezése a táblázat számára a szakok és a privát adatok táblával összekötve
app.get('/api/get/felhasznalok', requireLogin, async (req, res) => {
    try {
        const query = `
            SELECT
                szemely.Id,
                szemely.Aktiv,
                szemely.Szerepkor,
                szemely.Keresztnev,
                szemely.Vezeteknev,
                IF(privatadatok.EmailPublikus = 1, szemely.Email, NULL) AS Email,
                IF(privatadatok.TelefonszamPublikus = 1, szemely.Telefonszam, NULL) AS Telefonszam,
                szemely.VegzesEve,
                szemely.SzuletesiIdo,
                IF(privatadatok.LakcimPublikus = 1, szemely.Lakcim, NULL) AS Lakcim,
                IF(privatadatok.IranyitoszamPublikus = 1, szemely.Iranyitoszam, NULL) AS Iranyitoszam,
                IF(privatadatok.VarosPublikus = 1, szemely.Varos, NULL) AS Varos,
                szemely.Orszag,
                szakok.Nev AS SzakNev,
                privatadatok.EmailPublikus,
                privatadatok.TelefonszamPublikus,
                privatadatok.LakcimPublikus,
                privatadatok.IranyitoszamPublikus,
                privatadatok.VarosPublikus
            FROM szemely
                LEFT JOIN szakok ON szemely.SzakId = szakok.Id
                LEFT JOIN privatadatok ON szemely.Id = privatadatok.FelhasznaloId
        `;

        const data = await DM.runQuery(query);
        res.json(data);
    } catch (err) {
        console.error("Hiba a felhasználók lekérdezésekor:", err);
        sendMessage(res, 500, "Adatbázis hiba történt a felhasználók betöltése közben.");
    }
});

app.get('/api/get/user-data', requireLogin, async (req, res) => {
    try {
        const query = `
            SELECT
                szemely.Vezeteknev,
                szemely.Keresztnev,
                szemely.Email,
                szemely.Telefonszam,
                DATE_FORMAT(szemely.SzuletesiIdo, '%Y-%m-%d') AS SzuletesiIdo,
                szemely.Lakcim,
                szemely.Iranyitoszam,
                szemely.Varos,
                szemely.Orszag,
                szemely.VegzesEve,
                szakok.Nev AS SzakNev,
                COALESCE(privatadatok.EmailPublikus, 0) AS EmailPublikus,
                COALESCE(privatadatok.TelefonszamPublikus, 0) AS TelefonszamPublikus,
                COALESCE(privatadatok.LakcimPublikus, 0) AS LakcimPublikus,
                COALESCE(privatadatok.IranyitoszamPublikus, 0) AS IranyitoszamPublikus,
                COALESCE(privatadatok.VarosPublikus, 0) AS VarosPublikus
            FROM szemely
                     LEFT JOIN szakok ON szemely.SzakId = szakok.Id
                     LEFT JOIN privatadatok ON szemely.Id = privatadatok.FelhasznaloId
            WHERE szemely.Id = ?
        `;

        const { rows } = await DM.runQuery(query, [req.session.userId]);

        if (!rows || rows.length === 0) {
            return sendMessage(res, 404, "Felhasználó nem található.");
        }

        res.json(rows[0]);
    } catch (err) {
        console.error("Hiba a profil adatok lekérésekor:", err);
        sendMessage(res, 500, "Adatbázis hiba történt az adatok lekérésekor.");
    }
});

app.get('/api/get/is-logged-in', (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({
            loggedIn: false,
            message: "Nem bejelentkezett felhasználó!"
        });
    }

    res.json({
        loggedIn: true,
        userId: req.session.userId,
        role: req.session.role
    });
});

app.post('/api/post/update-profile', requireLogin, async (req, res) => {
    const validationError = validateProfileUpdate(req.body);
    if (validationError) {
        return sendMessage(res, 400, validationError);
    }

    const {
        email, telefonszam, lakcim, iranyitoszam, varos, orszag, jelszo,
        emailPublikus, telefonszamPublikus, lakcimPublikus, iranyitoszamPublikus, varosPublikus
    } = req.body;
    const cleanPhone = String(telefonszam).replace(/\D/g, '');

    try {
        const { rows } = await DM.runQuery(
            'SELECT Id FROM szemely WHERE Email = ? AND Id != ?',
            [email, req.session.userId]
        );
        if (rows.length > 0) {
            return sendMessage(res, 409, "Ez az email cím már regisztrálva van!");
        }

        let sql = `
            UPDATE szemely SET Email = ?, Telefonszam = ?, Lakcim = ?, Iranyitoszam = ?, Varos = ?, Orszag = ?
        `;
        const params = [email, cleanPhone, lakcim.trim(), Number(iranyitoszam), varos.trim(), orszag.trim()];

        if (jelszo && String(jelszo).trim().length > 0) {
            const hash = await DataModule.generatePasswordHash(jelszo);
            sql += `, Jelszo = ? `;
            params.push(hash);
        }

        sql += ` WHERE Id = ?`;
        params.push(req.session.userId);

        await DM.runExecute(sql, params, req);

        const privatSql = `
            UPDATE privatadatok
            SET EmailPublikus = ?,
                TelefonszamPublikus = ?,
                LakcimPublikus = ?,
                IranyitoszamPublikus = ?,
                VarosPublikus = ?
            WHERE FelhasznaloId = ?
        `;

        const privatParams = [
            emailPublikus === true ? 1 : 0,
            telefonszamPublikus === true ? 1 : 0,
            lakcimPublikus === true ? 1 : 0,
            iranyitoszamPublikus === true ? 1 : 0,
            varosPublikus === true ? 1 : 0,
            req.session.userId
        ];

        await DM.runExecute(privatSql, privatParams, req);
        
        sendMessage(res, 200, "Profil sikeresen frissítve!");
    } catch (err) {
        console.error("Hiba a profil mentésekor:", err);
        sendMessage(res, 500, "Nem sikerült menteni a módosításokat.");
    }
});

app.get('/api/get/cikkek', requireLogin, async (req, res) => {
    try {
        const query = `
            SELECT
                cikkek.Id,
                cikkek.Cim,
                cikkek.Tartalom,
                cikkek.KozzetetelDatum,
                CONCAT(szemely.Vezeteknev, ' ', szemely.Keresztnev) AS SzerzoNev
            FROM cikkek
            LEFT JOIN szemely ON cikkek.FelhasznaloId = szemely.Id
            ORDER BY cikkek.KozzetetelDatum DESC
        `;

        const { rows } = await DM.runQuery(query);
        res.json(rows);
    } catch (err) {
        console.error("Hiba a cikkek lekérésekor:", err);
        sendMessage(res, 500, "Nem sikerült betölteni a cikkeket.");
    }
});

app.post('/api/post/cikk', requireLogin, async (req, res) => {
    const validationError = validateArticle(req.body);
    if (validationError) {
        return sendMessage(res, 400, validationError);
    }

    try {
        const sql = `
            INSERT INTO cikkek (Cim, Tartalom, KozzetetelDatum, FelhasznaloId)
            VALUES (?, ?, CURDATE(), ?)
        `;
        const params = [req.body.cim.trim(), req.body.tartalom.trim(), req.session.userId];

        await DM.runExecute(sql, params, req);
        sendMessage(res, 201, "Cikk sikeresen közzétéve!");
    } catch (err) {
        console.error("Hiba a cikk mentésekor:", err);
        sendMessage(res, 500, "Szerverhiba történt a cikk mentése során.");
    }
});

app.get('/api/get/cikk', requireLogin, async (req, res) => {
    const articleId = parseArticleId(req.query.id || req.query.articleid);
    if (!articleId) {
        return sendMessage(res, 400, "Érvénytelen cikk azonosító!");
    }

    try {
        const query = `
            SELECT
                cikkek.Id,
                cikkek.Cim,
                cikkek.Tartalom,
                cikkek.KozzetetelDatum,
                cikkek.FelhasznaloId,
                CONCAT(szemely.Vezeteknev, ' ', szemely.Keresztnev) AS SzerzoNev
            FROM cikkek
            LEFT JOIN szemely ON cikkek.FelhasznaloId = szemely.Id
            WHERE cikkek.Id = ?
        `;

        const { rows } = await DM.runQuery(query, [articleId]);

        if (!rows || rows.length === 0) {
            return sendMessage(res, 404, "A cikk nem található.");
        }

        const article = rows[0];
        res.json({
            ...article,
            canModify: canUserModifyArticle(req, article.FelhasznaloId)
        });
    } catch (err) {
        console.error("Hiba a cikk lekérésekor:", err);
        sendMessage(res, 500, "Nem sikerült betölteni a cikket.");
    }
});

app.post('/api/post/update-cikk', requireLogin, async (req, res) => {
    const articleId = parseArticleId(req.body?.id);
    if (!articleId) {
        return sendMessage(res, 400, "Érvénytelen cikk azonosító!");
    }

    const validationError = validateArticle(req.body);
    if (validationError) {
        return sendMessage(res, 400, validationError);
    }

    try {
        if (!await verifyArticlePermission(req, res, articleId)) return;

        const sql = `UPDATE cikkek SET Cim = ?, Tartalom = ? WHERE Id = ?`;
        await DM.runExecute(sql, [req.body.cim.trim(), req.body.tartalom.trim(), articleId], req);

        sendMessage(res, 200, "Cikk sikeresen módosítva!");
    } catch (err) {
        console.error("Hiba a cikk módosításakor:", err);
        sendMessage(res, 500, "Szerverhiba történt a cikk módosítása során.");
    }
});

app.post('/api/post/delete-cikk', requireLogin, async (req, res) => {
    const articleId = parseArticleId(req.body?.id);
    if (!articleId) {
        return sendMessage(res, 400, "Érvénytelen cikk azonosító!");
    }

    try {
        if (!await verifyArticlePermission(req, res, articleId)) return;

        await DM.runExecute('DELETE FROM cikkek WHERE Id = ?', [articleId], req);
        sendMessage(res, 200, "Cikk sikeresen törölve!");
    } catch (err) {
        console.error("Hiba a cikk törlésekor:", err);
        sendMessage(res, 500, "Szerverhiba történt a cikk törlése során.");
    }
});

app.listen(port, function () {
    console.log(`Server listening at http://localhost:${port}`);
});