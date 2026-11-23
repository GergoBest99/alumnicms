const express = require('express');
const session = require('express-session');
const rateLimit = require('express-rate-limit');
const DataModule = require("./datamodule");

const app = express();
const port = 3000;
const DM = new DataModule({});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

app.use(session({
    secret: 'Nj!7,dtS6!V$FhJS-3MkP{$y=pFH$:nGx#YDp,96TzejVT2isjm27T:=M;iWe[er',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: false // HTTPS szerveren ez legyen true
    }
}));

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
        const { rows } = await DM.runQuery('SELECT Id FROM szemely WHERE Email = ?', [email]);
        if (rows.length > 0) {
            return sendMessage(res, 409, "Ez az email cím már regisztrálva van!");
        }

        const passwordHash = await DataModule.generatePasswordHash(jelszo);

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
            szerepkor, vezeteknev, keresztnev, email,
            cleanPhone, passwordHash, szuletesiIdo, lakcim, iranyitoszam,
            varos, orszag, vegzesEve, szakId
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

        res.status(201).json({
            message: "Sikeres regisztráció! A fiók jóváhagyásra vár.",
            email: email
        });
    } catch (err) {
        console.error("Registration error:", err);
        sendMessage(res, 500, "Szerverhiba történt a regisztráció során.");
    }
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
        userId: req.session.userId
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