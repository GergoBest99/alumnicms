const express = require('express');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const session = require('express-session');
const DataModule = require("./datamodule");
const rateLimit = require('express-rate-limit');

const port = 3000;

app.use(express.static('public'));
const DM = new DataModule({});

app.use(session({
    secret: 'Nj!7,dtS6!V$FhJS-3MkP{$y=pFH$:nGx#YDp,96TzejVT2isjm27T:=M;iWe[er',
    resave: false,
    saveUninitialized: true
}));

// a header-ök kikapcsolva, hogy a szerver ne adja vissza, hogy mennyi próba van összesen, mennyi van hátra és mikor jár le az idő
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    standardHeaders: false,
    legacyHeaders: false,
    message: { message: "Túl sok sikertelen bejelentkezési kísérlet. Kérjük, próbálja meg később." }
});

const registerLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    standardHeaders: false,
    legacyHeaders: false,
    message: { message: "Túl sok regisztrációs kísérlet történt erről a hálózatról. Kérjük, próbálja meg később." }
});

async function sendJsonToFrontend(res, sql, params = []) {
    try {
        const data = await DM.runQuery(sql, params);
        res.json(data);
    } catch (err) {
        console.error("Error sending JSON to frontend:", err);
        res.status(500).json({ message: "Adatbázis hiba: " + err.message });
    }
}

function validateRegistration(data) {
    const {
        email, jelszo, vezeteknev, keresztnev, telefonszam,
        szuletesiIdo, lakcim, iranyitoszam, varos, orszag, szerepkor
    } = data;
    
    if (
        !email || !jelszo || !vezeteknev || !keresztnev || !telefonszam || !szuletesiIdo || !lakcim || 
        !iranyitoszam || !varos || !orszag || !szerepkor
    ) {
        return "Minden mező kitöltése kötelező!";
    }
    
    if (szerepkor !== 'diak' && szerepkor !== 'tanar') {
        return "A szerepkör csak 'diak' vagy 'tanar' lehet!";
    }
    
    if (!/^[a-z0-9._-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)) {
        return "Érvénytelen e-mail cím! Csak kisbetűket, számokat, illetve kötőjelet, pontot vagy aláhúzást tartalmazhat.";
    }
    
    const jelszoRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{10,}$/;
    if (!jelszoRegex.test(jelszo)) {
        return "A jelszónak legalább 10 karakterből kell állnia, és tartalmaznia kell kisbetűt, nagybetűt, számot és speciális karaktert!";
    }
    
    const cleanPhone = String(telefonszam).replace(/\D/g, '');
    if (cleanPhone.length !== 11 || (!cleanPhone.startsWith('06') && !cleanPhone.startsWith('36'))) {
        return "A telefonszámnak 11 számjegyűnek kell lennie és '06' vagy '36'-tal kell kezdődnie!";
    }
    
    const zip = Number(iranyitoszam);
    if (!Number.isInteger(zip) || zip < 1000 || zip > 9999) {
        return "Az irányítószámnak 4 számjegyűnek kell lennie (1000–9999)!";
    }
    
    if (!/^\d{4}-\d{2}-\d{2}$/.test(szuletesiIdo) || isNaN(Date.parse(szuletesiIdo)) || new Date(szuletesiIdo) > new Date()) {
        return "Érvénytelen születési idő (ÉÉÉÉ-HH-NN formátum szükséges, és nem lehet jövőbeli dátum)!";
    }

    if (
        email.length > 50 || vezeteknev.length > 30 || keresztnev.length > 30 || varos.length > 30 || 
        orszag.length > 30 || lakcim.length > 40
    ) {
        return "Egyes mezők túllépik a megengedett maximális hosszt!";
    }

    // minden rendben
    return null;
}

app.post('/api/auth/register', registerLimiter, async (req, res) => {
    const isValidationError = validateRegistration(req.body || {});
    if (isValidationError) {
        return res.status(400).json({
            message: isValidationError
        });
    }

    const {
        email, jelszo, vezeteknev, keresztnev, telefonszam, szuletesiIdo, lakcim,
        iranyitoszam, varos, orszag, szerepkor, vegzesEve, szakId
    } = req.body;

    const cleanPhone = String(telefonszam).replace(/\D/g, '');

    try {
        const { rows } = await DM.runQuery('SELECT Id FROM szemely WHERE Email = ?', [email]);
        if (rows.length > 0) {
            return res.status(409).json({
                message: "Ez az email cím már regisztrálva van!"
            });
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
            vegzesEve,
            szakId
        ];

        const insertUserResult = await DM.runExecute(sql, params, req);
        const newUserId = insertUserResult.rows.insertId;

        const privatSql = `
            INSERT INTO privatadatok (
                FelhasznaloId,
                EmailPublikus,
                TelefonszamPublikus,
                LakcimPublikus,
                IranyitoszamPublikus,
                VarosPublikus
            ) VALUES (?, 0, 0, 0, 0, 0)
        `;

        await DM.runExecute(privatSql, [newUserId], req);

        res.status(201).json({
            message: "Sikeres regisztráció! A fiók jóváhagyásra vár.",
            email: email
        });

    } catch (err) {
        console.error("Registration error:", err);
        res.status(500).json({ message: "Szerverhiba történt a regisztráció során." });
    }
});

app.post('/api/auth/login', loginLimiter, async (req, res) => {
    const { email, jelszo } = req.body || {};

    if (!email || !jelszo) {
        return res.status(400).json({
            valid: false,
            message: "Email és jelszó szükséges!"
        });
    }

    try {
        const { rows } = await DM.runQuery(
            'SELECT Id, Jelszo, Aktiv, Szerepkor FROM szemely WHERE Email = ?', [email]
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

        req.session.userId = user.Id;
        req.session.role = user.Szerepkor;

        res.json({
            valid: true,
            message: "Sikeres bejelentkezés!",
            role: user.Szerepkor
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
        res.status(500).json({
            message: "Nem sikerült betölteni a szakokat."
        });
    }
});

// Felhasználók lekérdezése a táblázat számára a szakok és a privát adatok táblával összekötve
app.get('/api/get/felhasznalok', async (req, res) => {
    try {
        const query = `
            SELECT
                szemely.Id,
                szemely.Aktiv,
                szemely.Szerepkor,
                szemely.Keresztnev,
                szemely.Vezeteknev,
                szemely.Email,
                szemely.Telefonszam,
                szemely.VegzesEve,
                szemely.SzuletesiIdo,
                szemely.Lakcim,
                szemely.Iranyitoszam,
                szemely.Varos,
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
        res.status(500).json({
            message: "Adatbázis hiba történt a felhasználók betöltése közben."
        });
    }
});

app.get('/api/get/user-data', async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({
            message: "Nem bejelentkezett felhasználó!"
        });
    }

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
                szakok.Nev AS SzakNev
            FROM szemely
            LEFT JOIN szakok ON szemely.SzakId = szakok.Id
            WHERE szemely.Id = ?
        `;

        const { rows } = await DM.runQuery(query, [req.session.userId]);

        if (!rows || rows.length === 0) {
            return res.status(404).json({
                message: "Felhasználó nem található."
            });
        }
        
        res.json(rows[0]);
    } catch (err) {
        console.error("Hiba a profil adatok lekérésekor:", err);
        res.status(500).json({
            message: "Adatbázis hiba történt az adatok lekérésekor."
        });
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

app.post('/api/post/update-profile', async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ message: "Nincs bejelentkezve!" });
    }

    const { email, telefonszam, lakcim, iranyitoszam, varos, orszag, jelszo } = req.body;

    try {
        let sql = `
            UPDATE szemely SET Email = ?, Telefonszam = ?, Lakcim = ?, Iranyitoszam = ?, Varos = ?, Orszag = ?
        `;
        const params = [email, telefonszam, lakcim, iranyitoszam, varos, orszag];

        if (jelszo && jelszo.trim().length > 0) {
            const jelszoRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{10,}$/;

            if (!jelszoRegex.test(jelszo)) {
                return res.status(400).json({
                    message: "A jelszónak legalább 10 karakterből kell állnia, és tartalmaznia kell kisbetűt," +
                        " nagybetűt, számot és speciális karaktert!"
                });
            }

            const hash = await DataModule.generatePasswordHash(jelszo);
            sql += `, Jelszo = ? `;
            params.push(hash);
        }

        sql += ` WHERE Id = ?`;
        params.push(req.session.userId);

        await DM.runExecute(sql, params, req);

        res.json({ message: "Profil sikeresen frissítve!" });
    } catch (err) {
        console.error("Hiba a profil mentésekor:", err);
        res.status(500).json({
            message: "Nem sikerült menteni a módosításokat."
        });
    }
});

app.get('/api/get/cikkek', async (req, res) => {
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
        res.status(500).json({
            message: "Nem sikerült betölteni a cikkeket."
        });
    }
});

app.post('/api/post/cikk', async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({
            message: "A cikk beküldéséhez be kell jelentkezned!"
        });
    }

    const { cim, tartalom } = req.body || {};
    
    if (!cim || !cim.trim() || !tartalom || !tartalom.trim()) {
        return res.status(400).json({
            message: "A cím és a tartalom kitöltése kötelező!"
        });
    }

    if (cim.length > 128) {
        return res.status(400).json({
            message: "A cím nem lehet hosszabb 128 karakternél!"
        });
    }

    if (tartalom.length > 10000) {
        return res.status(400).json({
            message: "A tartalom nem lehet hosszabb 10 000 karakternél!"
        });
    }

    try {
        const sql = `
            INSERT INTO cikkek (Cim, Tartalom, KozzetetelDatum, FelhasznaloId)
            VALUES (?, ?, CURDATE(), ?)
        `;
        const params = [cim.trim(), tartalom.trim(), req.session.userId];

        await DM.runExecute(sql, params, req);

        res.status(201).json({
            message: "Cikk sikeresen közzétéve!"
        });
    } catch (err) {
        console.error("Hiba a cikk mentésekor:", err);
        res.status(500).json({
            message: "Szerverhiba történt a cikk mentése során."
        });
    }
});

app.get('/api/get/cikk', async (req, res) => {
    const articleId = Number(req.query.id || req.query.articleid);

    if (!Number.isInteger(articleId) || articleId <= 0) {
        return res.status(400).json({
            message: "Érvénytelen cikk azonosító!"
        });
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
            return res.status(404).json({
                message: "A cikk nem található."
            });
        }

        const article = rows[0];
        // a Boolean azért kell hogy ne legyen undefined és ez miatt visszatudjon adni vagy igazat vagy hamisat
        const isOwner = Boolean(req.session.userId) && Number(article.FelhasznaloId) === Number(req.session.userId);
        const isAdmin = req.session.role === 'admin';

        res.json({
            ...article,
            canModify: isOwner || isAdmin
        });
    } catch (err) {
        console.error("Hiba a cikk lekérésekor:", err);
        res.status(500).json({
            message: "Nem sikerült betölteni a cikket."
        });
    }
});

app.post('/api/post/update-cikk', async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({
            message: "A cikk módosításához be kell jelentkezned!"
        });
    }

    const { id, cim, tartalom } = req.body || {};
    const articleId = Number(id);

    if (!Number.isInteger(articleId) || articleId <= 0) {
        return res.status(400).json({
            message: "Érvénytelen cikk azonosító!"
        });
    }

    if (typeof cim !== 'string' || !cim.trim() || typeof tartalom !== 'string' || !tartalom.trim()) {
        return res.status(400).json({
            message: "A cím és a tartalom kitöltése kötelező!"
        });
    }

    const trimmedTitle = cim.trim();
    const trimmedContent = tartalom.trim();

    if (trimmedTitle.length > 128) {
        return res.status(400).json({
            message: "A cím nem lehet hosszabb 128 karakternél!"
        });
    }

    if (trimmedContent.length > 10000) {
        return res.status(400).json({
            message: "A tartalom nem lehet hosszabb 10 000 karakternél!"
        });
    }

    try {
        const { rows } = await DM.runQuery(
            'SELECT FelhasznaloId FROM cikkek WHERE Id = ?',
            [articleId]
        );

        if (!rows || rows.length === 0) {
            return res.status(404).json({
                message: "A cikk nem található."
            });
        }

        const isOwner = Number(rows[0].FelhasznaloId) === Number(req.session.userId);
        const isAdmin = req.session.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                message: "Nincs jogosultságod a cikk módosításához!"
            });
        }

        const sql = `
            UPDATE cikkek
            SET Cim = ?, Tartalom = ?
            WHERE Id = ?
        `;

        await DM.runExecute(sql, [trimmedTitle, trimmedContent, articleId], req);

        res.json({
            message: "Cikk sikeresen módosítva!"
        });
    } catch (err) {
        console.error("Hiba a cikk módosításakor:", err);
        res.status(500).json({
            message: "Szerverhiba történt a cikk módosítása során."
        });
    }
});

app.post('/api/post/delete-cikk', async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({
            message: "A cikk törléséhez be kell jelentkezned!"
        });
    }

    const articleId = Number(req.body?.id);

    if (!Number.isInteger(articleId) || articleId <= 0) {
        return res.status(400).json({
            message: "Érvénytelen cikk azonosító!"
        });
    }

    try {
        const { rows } = await DM.runQuery(
            'SELECT FelhasznaloId FROM cikkek WHERE Id = ?',
            [articleId]
        );

        if (!rows || rows.length === 0) {
            return res.status(404).json({
                message: "A cikk nem található."
            });
        }

        const isOwner = Number(rows[0].FelhasznaloId) === Number(req.session.userId);
        const isAdmin = req.session.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                message: "Nincs jogosultságod a cikk törléséhez!"
            });
        }

        await DM.runExecute('DELETE FROM cikkek WHERE Id = ?', [articleId], req);

        res.json({
            message: "Cikk sikeresen törölve!"
        });
    } catch (err) {
        console.error("Hiba a cikk törlésekor:", err);
        res.status(500).json({
            message: "Szerverhiba történt a cikk törlése során."
        });
    }
});

app.listen(port, function () {
    console.log(`Server listening at http://localhost:${port}`);
});