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


/*
Gergőnek:

the salt might be automatically generated and saved into the hash, meaning the "JelszoSalt" column is not needed


const argon2 = require('argon2');
const crypto = require('node:crypto'); // Native Node.js module

async function generatePasswordHash(password) {
  try {
    // 1. Manually generate a secure 16-byte random salt
    const saltBuffer = crypto.randomBytes(16);

    // 2. Pass the salt buffer into the options object
    const secureHash = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 65536,  // 64 MB
      timeCost: 3,        // 3 passes
      parallelism: 4,
      salt: saltBuffer    // <--- Overriding with your custom salt
    });

    // 3. Return an object containing both the salt (as hex) and the final hash string
    return {
      salt: saltBuffer.toString('hex'),
      hash: secureHash
    };
  }
  
  catch (err)
  {
    console.error("Hashing failed:", err);
    throw err;
  }
}

// Usage Example:
// generatePasswordHash("userPassword123").then(result => console.log(result));
 */