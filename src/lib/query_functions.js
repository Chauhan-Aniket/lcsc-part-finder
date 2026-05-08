const { PriceHolder } = require('./utils');

function queryTotal(con, table, whereClause, params) {
    const stmt = con.prepare(`SELECT COUNT(*) as count FROM "${table}" ${whereClause}`);
    const row = stmt.get(...params);
    return row.count;
}

function queryColumnUniques(con, table, column, whereClause, params) {
    const query = `
        SELECT DISTINCT "${column}"
        FROM "${table}"
        ${whereClause}
        ORDER BY "${column}"
    `;
    const stmt = con.prepare(query);
    const rows = stmt.all(...params);
    return rows.map(row => row[column]);
}

function queryFilteredData(con, table, options = {}) {
    const {
        where = {},
        sorting = null,
        priceQty = 100,
        limit = 25,
        page = 1
    } = options;

    let whereClause = "";
    let idx = 0;
    const params = [];

    for (const w of Object.keys(where)) {
        const val = where[w];

        if (val === null || val === undefined) {
            continue;
        }

        let placeholder = "";

        if (["Description", "MFR.Part", "LCSC Part"].includes(w)) {
            const comb = ["MFR.Part", "LCSC Part"].includes(w) ? " OR " : " AND ";
            const tmp = `"${w}" LIKE ?`;
            
            if (Array.isArray(val)) {
                placeholder = `(${Array(val.length).fill(tmp).join(comb)})`;
                params.push(...val.map(v => `${v}`));
            } else {
                placeholder = tmp;
                params.push(`${val}`);
            }

            if (idx === 0) {
                whereClause += ` WHERE ${placeholder}`;
            } else {
                whereClause += ` AND ${placeholder}`;
            }

        } else {
            if (w === "Stock") {
                placeholder = ">= ?";
                params.push(val);
            } else {
                if (w === "Library Type" && Array.isArray(val) && val.length === 2 && 
                    val.includes("Basic") && val.includes("Extended")) {
                    // Nothing to do
                    continue;
                }

                if (Array.isArray(val)) {
                    placeholder = `IN (${Array(val.length).fill("?").join(",")})`;
                    params.push(...val);
                } else {
                    placeholder = "= ?";
                    params.push(val);
                }
            }

            if (idx === 0) {
                whereClause += ` WHERE "${w}" ${placeholder}`;
            } else {
                whereClause += ` AND "${w}" ${placeholder}`;
            }
        }

        idx += 1;
    }

    let orderClause = "";
    if (sorting) {
        orderClause = `ORDER BY "${sorting[0]}" ${sorting[1] === "asc" ? "ASC" : "DESC"}`;
    }

    const total = queryTotal(con, table, whereClause, params);
    const first = queryColumnUniques(con, table, "First Category", whereClause, params);
    const second = queryColumnUniques(con, table, "Second Category", whereClause, params);
    const pkg = queryColumnUniques(con, table, "Package", whereClause, params);
    const mfg = queryColumnUniques(con, table, "Manufacturer", whereClause, params);

    let limitClause = "";
    if (limit) {
        limitClause = `LIMIT ${limit} OFFSET ${(page - 1) * limit}`;
    }

    const query = `SELECT * FROM "${table}" ${whereClause} ${orderClause} ${limitClause}`;
    const stmt = con.prepare(query);
    const data = stmt.all(...params);

    const priceTooltips = [];

    data.forEach(row => {
        const pm = new PriceHolder(row["Price"]);
        row["Price"] = pm.getPrice(priceQty);
        priceTooltips.push(pm.toString());
    });

    if (sorting && sorting[0] === "Price") {
        data.sort((a, b) => {
            if (sorting[1] === "asc") {
                return a["Price"] - b["Price"];
            } else {
                return b["Price"] - a["Price"];
            }
        });
    }

    data.forEach(row => {
        row["Price"] = parseFloat(row["Price"]).toFixed(2);
    });

    return {
        total,
        first,
        second,
        pkg,
        mfg,
        priceTooltips,
        data
    };
}

module.exports = {
    queryFilteredData
};
