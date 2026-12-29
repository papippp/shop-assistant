require("dotenv").config()
const express = require("express")
const cors = require("cors")

const app = express()
const PORT = process.env.port || 5000

app.use(cors())
app.use(express.json())

const { GoogleGenAI } = require("@google/genai")
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
app.post("/api/chat", async (req, res) => {
    const message = req.body?.message

    if (typeof message !== "string" || !message.trim() || message.length > 2000)
        return res.status(400).json({ error: "Send a message under 2,000 characters" })
    try {
        const interaction = await ai.interactions.create({
            model: "gemini-3.8-flash",
            input: message,
            system_instruction: "You are a friendly assistant for a small online shop. Keep answers short.",
            generation_config: { max_output_tokens: 1000 },
        })
        res.json({ reply: interaction.output_text })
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