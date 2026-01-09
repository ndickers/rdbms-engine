import * as readline from "readline";
import { DatabaseEngine } from "../core/Database";
import { Table } from "../core/Table";

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const db = new DatabaseEngine();

console.log("RDBMS started. Type 'exit' to quit.");

rl.on("line", (input) => {
    try {
        const command = input.trim();
        if (command === "exit") {
            rl.close();
            return;
        }

        if (command.startsWith("CREATE DATABASE")) {
            const dbName = command.split(" ")[2];
            db.createDatabase(dbName);
            return;
        }

        if (command.startsWith("USE")) {
            const dbName = command.split(" ")[1];
            db.useDatabase(dbName);
            return;
        }

        if (command === "SHOW DATABASES") {
            db.listDatabases().forEach(db => {
                console.log(db);
            });
            return;
        }

        if (command.toUpperCase().startsWith("CREATE TABLE")) {
            const match = command.match(/CREATE TABLE (\w+)\s*\((.+)\)/i);
            if (!match) {
                console.log("Invalid CREATE TABLE syntax");
                return;
            }

            const tableName = match[1];
            const columnsDef = match[2];

            db.createTable(tableName, columnsDef);
            console.log(`Table '${tableName}' created`);
            return;
        }


        if (command === "SHOW TABLES") {
            console.log(db.listTables());
            return;
        }

        if (command.startsWith("INSERT INTO")) {
            const match = command.match(/INSERT INTO (\w+)\s*\((.+)\)\s*VALUES\s*\((.+)\)/i);
            if (!match) {
                console.log("Invalid INSERT syntax");
                return;
            }
            const tableName = match[1];
            const columns = match[2].split(",").map(c => c.trim());
            const values = match[3].split(",").map(v => v.trim());

            const row: Record<string, any> = {};
            for (let i = 0; i < columns.length; i++) {
                let val: any = values[i];

                if (!isNaN(Number(val))) val = Number(val);
                else if (val.toLowerCase() === "true") val = true;
                else if (val.toLowerCase() === "false") val = false;
                else val = val.replace(/^"|"$/g, ""); // remove quotes

                row[columns[i]] = val;
            }

            try {
                const table = db.getTables().get(tableName);
                if (!table) throw new Error(`Table ${tableName} does not exist`);
                table.insert(row);
            } catch (err: any) {
                console.error("Error:", err.message);
            }
            return;
        }

        if (command.startsWith("SELECT")) {

            const match = command.match(/SELECT (.+) FROM (\w+)/i);
            if (!match) {
                console.log("Invalid SELECT syntax");
                return;
            }

            const colsPart = match[1].trim();
            const tableName = match[2].toLowerCase();

            const columns: string[] = colsPart === "*" ? [] : colsPart.split(",").map(c => c.trim());

            try {
                const table = db.currentTables().get(tableName);
                if (!table) throw new Error(`Table ${tableName} does not exist`);

                const rows = table.select(columns);

                if (rows.length === 0) {
                    console.log("No rows found");
                } else {
                    console.table(rows);
                }
            } catch (err: any) {
                console.error("Error:", err.message);
            }
            return;
        }

        if (command.startsWith("UPDATE")) {
            const match = command.match(/UPDATE (\w+) SET (.+?)( WHERE (.+))?$/i);
            if (!match) {
                console.log("Invalid UPDATE syntax");
                return;
            }

            const tableName = match[1].toLowerCase();
            const updatesPart = match[2];
            const wherePart = match[4];

            const updates: Record<string, any> = {};
            updatesPart.split(",").forEach(pair => {
                const [col, valRaw] = pair.split("=").map(s => s.trim());
                let val: any = valRaw;
                if (!isNaN(Number(val))) val = Number(val);
                else if (val.toLowerCase() === "true") val = true;
                else if (val.toLowerCase() === "false") val = false;
                else val = val.replace(/^"|"$/g, "");
                updates[col] = val;
            });

            try {
                const table = db.currentTables().get(tableName);
                if (!table) throw new Error(`Table ${tableName} does not exist`);


                let whereFn: ((row: Record<string, any>) => boolean) | undefined;
                if (wherePart) {
                    // very simple: only equality like id=1
                    const [col, valRaw] = wherePart.split("=").map(s => s.trim());
                    let val: any = valRaw;
                    if (!isNaN(Number(val))) val = Number(val);
                    else if (val.toLowerCase() === "true") val = true;
                    else if (val.toLowerCase() === "false") val = false;
                    else val = val.replace(/^"|"$/g, "");
                    whereFn = (row) => row[col] === val;
                }

                table.update(updates, whereFn);
            } catch (err: any) {
                console.error("Error:", err.message);
            }
            return;
        }

        if (command.startsWith("DELETE FROM")) {

            const match = command.match(/DELETE FROM (\w+)( WHERE (.+))?$/i);
            if (!match) {
                console.log("Invalid DELETE syntax");
                return;
            }

            const tableName = match[1].toLowerCase();
            const wherePart = match[3]; // may be undefined

            try {
                const table = db.currentTables().get(tableName);
                if (!table) throw new Error(`Table ${tableName} does not exist`);

                let whereFn: ((row: Record<string, any>) => boolean) | undefined;
                if (wherePart) {
                    const [col, valRaw] = wherePart.split("=").map(s => s.trim());
                    let val: any = valRaw;
                    if (!isNaN(Number(val))) val = Number(val);
                    else if (val.toLowerCase() === "true") val = true;
                    else if (val.toLowerCase() === "false") val = false;
                    else val = val.replace(/^"|"$/g, "");
                    whereFn = (row) => row[col] === val;
                }

                table.delete(whereFn);
            } catch (err: any) {
                console.error("Error:", err.message);
            }
            return;
        }

        console.log("Unknown command");
    } catch (error: any) {
        console.error("Error:", error.message);
    }
});
