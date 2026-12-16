const mysql = require('mysql2/promise');
const argon2 = require('argon2');

class DataModule {
    constructor(mysql_conn = {}) {
        // connection pool használata
        // max 10 db kapcsolat egyszerre sorbaállással (queue, oké?)
        // (nincsen semmilyen kapcsolat eldobva, mivel várakozik, ha túl sok van)
        this.pool = mysql.createPool({
            host: mysql_conn.host || 'localhost',
            user: mysql_conn.user || 'root',
            port: mysql_conn.port || "3306",
            password: mysql_conn.password || '123456',
            database: mysql_conn.database || 'alumnicms',
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });
    }

    async runQuery(sql, params = []) {
        let rowCount = 0;
        let pos = sql.toUpperCase().lastIndexOf("ORDER BY ");
        pos = pos === -1 ? sql.length : pos;
        let result = [];

        try {
            const [countResult] = await this.pool.execute(
                `SELECT COUNT(*) AS db FROM (${sql.substring(0, pos)}) AS tabla;`, params
            );
            rowCount = countResult[0].db | 0;

            if (rowCount > 0) {
                [result] = await this.pool.execute(sql, params);
            }

            return {
                message: "ok",
                maxcount: rowCount,
                rows: result
            };
        } catch (err) {
            console.error('Sql QueryError:', err);
            throw err;
        }
    }

    async runExecute(sql, params = [], req = null, loggedInUserId = null) {
        const user = loggedInUserId || req?.session?.userId || "Not Logged In";
        const clientIp = req?.socket?.remoteAddress || req?.ip || "Unknown IP";
        const clientUrl = req?.originalUrl || req?.url || clientIp;

        const cleanSql = sql.replace(/\s+/g, ' ').trim();

        try {
            const [result] = await this.pool.execute(sql, params);
            
            const logSql = `INSERT INTO naplo (FelhasznaloId, Url, \`Sql\`, DatumIdo) VALUES (?, ?, ?, NOW())`;
            await this.pool.execute(logSql, [String(user), clientUrl, cleanSql.substring(0, 1000)]);

            return {
                message: "ok",
                rows: result
            };
        } catch (err) {
            console.error('Sql Execute Error:', err);
            throw err;
        }
    }

    static async generatePasswordHash(password) {
        return await argon2.hash(password, {
            type: argon2.argon2id,
            memoryCost: 65536,
            timeCost: 3,
            parallelism: 4
        });
    }

    static async verifyPassword(hash, plainPassword) {
        try {
            return await argon2.verify(hash, plainPassword);
        } catch (err) {
            console.error("Verification error:", err);
            return false;
        }
    }
    async runInTransaction(callback) {
    const connection = await this.pool.getConnection();
    try {
        await connection.beginTransaction();
        const result = await callback(connection);
        await connection.commit();
        return result;
    } catch (err) {
        await connection.rollback();
        console.error('Sql Transaction Error:', err);
        throw err;
    } finally {
        connection.release();
    }
}

}


module.exports = DataModule;