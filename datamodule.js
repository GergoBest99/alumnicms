const mysql = require('mysql2/promise');

class DataModule {
    constructor(mysql_conn = {}) {
        this.mysql_conn = {
            host: mysql_conn.host || 'localhost',
            user: mysql_conn.user || 'root',
            port: mysql_conn.port || "3306",
            password: mysql_conn.password || '123456',
            database: mysql_conn.database || 'alumnicms'
        };
    }

    async runQuery(sql, params = []) {
        let rowCount = 0;
        let msg = "ok";
        let pos = sql.toUpperCase().lastIndexOf("ORDER BY ");
        
        pos === -1 ? pos = sql.length : pos;
        let json_data, connection, countResult, result= [];

        try
        {
            connection = await mysql.createConnection(this.mysql_conn);
            [countResult] = await connection.execute(`select count(*) as db from (${sql.substring(0, pos)}) as tabla;`, params);
            rowCount = countResult[0].db | 0;
            
            if (rowCount > 0)
            {
                [result] = await connection.execute(sql, params);
            }
            
        } 
        
        catch (err) 
        {
            msg = err.sqlMessage;
            rowCount = -1;
            console.error('Sql QueryError:', err);
        } 
        
        finally
        {
            if (connection)
                await connection.end();
            
            json_data = JSON.stringify({ "message":msg, "maxcount":rowCount, "rows":result });
        }
        
        return json_data;
    }

    async runExecute(sql, params = [], req, loggedInUserId) {
        let msg = "ok";
        let json_data, connection, result;
        let user = loggedInUserId || "- no login -";

        try
        {
            connection = await mysql.createConnection(this.mysql_conn);
            [result] = await connection.execute(sql, params);

            let logSql = `insert into naplo (FelhasznaloId, Url, \`Sql\`, DatumIdo) values (?, ?, ?, NOW())`;
            await connection.execute(logSql, [user, req.socket.remoteAddress, sql.substring(0, 250)]);
        }
        
        catch (err)
        {
            msg = err.sqlMessage;
            console.error('Sql Execute Error:', err);
        }
        
        finally
        {
            if (connection)
                await connection.end();
            json_data = JSON.stringify({"message":msg, "rows":result });
        }
        
        return json_data;
    }
}

module.exports = DataModule;