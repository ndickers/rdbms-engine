import { Table, Column, ColumnType } from "./Table";

type TableMap = Map<string, Table>;

export class DatabaseEngine {
    private databases: Map<string, TableMap> = new Map();
    private currentDB: string | null = null;

    // Create a new database
    createDatabase(name: string) {
        const dbName = name.toLowerCase();
        if (this.databases.has(dbName)) throw new Error(`Database ${name} already exists`);
        this.databases.set(dbName, new Map());
        console.log(`Database '${name}' created`);
    }

    // Switch database
    useDatabase(name: string) {
        const dbName = name.toLowerCase();
        if (!this.databases.has(dbName)) throw new Error(`Database ${name} does not exist`);
        this.currentDB = dbName;
        console.log(`Using database '${name}'`);
    }

    // Public getter for tables in current DB
    public currentTables(): TableMap {
        if (!this.currentDB) throw new Error("No database selected. Use 'USE database_name'");
        return this.databases.get(this.currentDB)!;
    }

    getTables(): TableMap {
        if (!this.currentDB) throw new Error("No database selected. Use 'USE database_name'");
        return this.databases.get(this.currentDB)!;
    }

    createTable(name: string, columnsDef?: string) {
        const tables = this.currentTables();
        const tableName = name.toLowerCase();
        if (tables.has(tableName)) throw new Error(`Table ${name} already exists`);

        let columns: Column[] = [];
        if (columnsDef) {
            columns = columnsDef.split(",").map(colStr => {
                const [colName, colTypeRaw] = colStr.trim().split(" ");
                const colType = colTypeRaw.toUpperCase() as ColumnType;
                if (!["INT", "STRING", "BOOLEAN"].includes(colType)) {
                    throw new Error(`Unsupported column type: ${colType}`);
                }
                return { name: colName, type: colType };
            });
        }

        const table = new Table(tableName, columns);
        tables.set(tableName, table);
        console.log(`Table '${tableName}' created with columns: ${columns.map(c => c.name).join(", ")}`);
    }
    listTables(): string[] {
        return Array.from(this.getTables().keys());
    }

    listDatabases(): string[] {
        return Array.from(this.databases.keys());
    }
}
