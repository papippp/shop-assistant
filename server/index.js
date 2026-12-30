require("dotenv").config()
const { askAI } = require("./ai")
const express = require("express")
const cors = require("cors")

const app = express()
const PORT = process.env.port || 5000

app.use(cors())
app.use(express.json())


app.post("/api/chat", async (req, res) => {
    const message = req.body?.message

    if (typeof message !== "string" || !message.trim() || message.length > 2000)
        return res.status(400).json({ error: "Send a message under 2,000 characters" })
    try {
        const reply = await askAI(message)
        res.json({ reply })
    }

    catch (err) {
        console.error(err)
        res.status(500).json({ error: "AI request failed" })
    }
})

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" })
})


app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
})