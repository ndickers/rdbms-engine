export type ColumnType = "INT" | "STRING" | "BOOLEAN";

export interface Column {
    name: string;
    type: ColumnType;
    primary?: boolean;
    unique?: boolean;
}

export class Table {
    name: string;
    columns: Column[];
    rows: any[] = [];

    constructor(name: string, columns: Column[]) {
        this.name = name;
        this.columns = columns;

        console.log(
            `DEBUG: Table '${name}' initialized with columns:`,
            columns
        );
    }

    insert(row: Record<string, any>) {
        // Check all required columns exist
        for (const col of this.columns) {
            if (!(col.name in row)) {
                console.log(`Missing value for column '${col.name}'`);
            }
            const val = row[col.name];
            switch (col.type) {
                case "INT":
                    if (typeof val !== "number") console.log(`Column '${col.name}' must be INT`);
                    break;
                case "STRING":
                    if (typeof val !== "string") console.log(`Column '${col.name}' must be STRING`);
                    break;
                case "BOOLEAN":
                    if (typeof val !== "boolean") console.log(`Column '${col.name}' must be BOOLEAN`);
                    break;
            }
        }

        this.rows.push(row);
        console.log(`Row inserted into '${this.name}'`);
    }


    select(columns?: string[]): any[] {
        if (!columns || columns.length === 0) return this.rows;

        return this.rows.map(row => {
            const result: Record<string, any> = {};
            for (const col of columns) {
                if (!(col in row)) console.log(`Column '${col}' does not exist`);
                result[col] = row[col];
            }
            return result;
        });
    }

    update(updates: Record<string, any>, where?: (row: Record<string, any>) => boolean) {
        let count = 0;
        for (const row of this.rows) {
            if (!where || where(row)) {
                for (const key in updates) {
                    const colName = key.replace(/^"|'|"$/g, "").toLowerCase();

                    const colDef = this.columns.find(c => c.name === colName);


                    if (!colDef) throw new Error(`Column '${colName}' does not exist`);

                    const val = updates[key];

                    switch (colDef.type) {
                        case "INT":
                            if (typeof updates[key] !== "number") throw new Error(`Column '${key}' must be INT`);
                            break;
                        case "STRING":
                            if (typeof updates[key] !== "string") throw new Error(`Column '${key}' must be STRING`);
                            break;
                        case "BOOLEAN":
                            if (typeof updates[key] !== "boolean") throw new Error(`Column '${key}' must be BOOLEAN`);
                            break;
                    }

                    row[key] = updates[key];
                }
                count++;
            }
        }
        console.log(`${count} row(s) updated in '${this.name}'`);
    }

    delete(where?: (row: Record<string, any>) => boolean) {
        let count = 0;
        this.rows = this.rows.filter(row => {
            const keep = where ? !where(row) : false;
            if (!keep) count++;
            return keep;
        });
        console.log(`${count} row(s) deleted from '${this.name}'`);
    }

}
