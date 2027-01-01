require("dotenv").config()
const { askAI } = require("./ai")
const { searchProducts } = require("./products")
const express = require("express")
const cors = require("cors")

const app = express()
const PORT = process.env.port || 5000

app.use(cors())
app.use(express.json())

function isValidMessage(m) {
    return (
        (m?.role === "user" || m?.role === "ai") &&
        typeof m.text === "string" &&
        m.text.trim() !== "" &&
        m.text.length <= (m.role == "user" ? 2000 : 8000)
    )
}

app.post("/api/chat", async (req, res) => {
    const messages = req.body?.messages

    if (
        !Array.isArray(messages) ||
        messages.length === 0 ||
        messages.length > 19 ||
        !messages.every(isValidMessage) ||
        messages.at(-1).role !== "user"
    )
        return res.status(400).json({ error: "Invalid message" })
    try {
        const reply = await askAI(messages)
        res.json({ reply })
    }

    catch (err) {
        console.error(err)
        res.status(500).json({ error: "AI request failed" })
    }
})

app.get("/api/products", async (req, res) => {
    try {
        res.json(await searchProducts(String(req.query.search || "")))
    }
    catch (err) {
        console.error(err)
        res.status(500).json({ error: "could not load products" })
    }
})

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" })
})


app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
})