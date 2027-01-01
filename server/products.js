const { Pool } = require("pg")
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
pool.on("error", (err) => console.error("Database error:", err.message))

async function searchProducts(search = "") {
    const words = search.trim().split(/\s+/).filter(Boolean).slice(0, 5)
    const conditions = words.map(
        (_, i) => `(name || ' ' || category || ' ' || description) ILIKE $${i + 1}`
    )
    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : ""

    const { rows } = await pool.query(
        `SELECT id, name, category, description, price_naira, stock
       FROM products ${where} ORDER BY name LIMIT 10`,
        words.map((word) => `%${word}%`)
    )
    return rows
}

module.exports = { searchProducts }