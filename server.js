const express = require('express');
const app = express();
const session = require('express-session');
const DataModule = require("./datamodule");
const port = 3000;

app.use(express.static('public'));
const DM = new DataModule( {} );

app.use(session({
    secret: 'Nj!7,dtS6!V$FhJS-3MkP{$y=pFH$:nGx#YDp,96TzejVT2isjm27T:=M;iWe[er',
    resave: false,
    saveUninitialized: true
}));

async function sendJsonToFrontend (res, sql, params = []) {
    let json_data = await DM.runQuery(sql, params);
    res.json(json_data);
}

app.listen(port, function (){ 
    console.log(`Server listening at http://localhost:${port}`); 
});

/*
Példák:

app.get('/api/users', async (req, res) => {
    const sql = 'SELECT * FROM users WHERE status = ?';
    const params = ['active'];
    let json_data = await DM.runQuery(sql, params);
    res.json(json_data);
});


app.post('/api/users', async (req, res) => {
    const sql = 'INSERT INTO users (name, email) VALUES (?, ?)';
    const params = [req.body.name, req.body.email];
    let json_data = await DM.runExecute(sql, params, req, req.session.userId);
    res.json(json_data);
});
 */