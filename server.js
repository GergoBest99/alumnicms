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
    console.log(`progi app listening at http://localhost:${port}`); 
});