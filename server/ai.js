const { GoogleGenAI } = require("@google/genai")
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

const MODELS = ["gemini-3.1-flash-lite", "gemini-3.8-flash"]

const SYSTEM = `You are a friendly assistant for a small online shop. Keep answers short.

Use what the customer has told you earlier in this conversation, such as their name, size or preferences. If they ask about something they already told you, answer from the conversation.

You do not have access to products, prices, stock or orders yet. If asked about them, say so honestly and never guess.`;

async function askAI(messages) {
    const input = messages.map((m) => ({
        type: m.role === "user" ? "user_input" : "model_output",
        content: [{ type: "text", text: m.text }],
    }))
    let lastError

    for (const model of MODELS) {
        try {
            const interaction = await ai.interactions.create(
                {
                    model,
                    input,
                    store: false,
                    system_instruction: SYSTEM,
                    generation_config: { max_output_tokens: 1000, thinking_level: "low" },

                },
                { timeout: 20000, maxRetries: 1 }
            )
            return interaction.output_text
        }
        catch (err) {
            const temporary = !err.status || err.status === 429 || err.staus >= 500
            if (!temporary) throw err
            console.warn(`${model} failed (${err.status || "no response"}), trying next model`)
            lastError = err
        }
    }

    throw lastError
}

module.exports = { askAI }