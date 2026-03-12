require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { Groq } = require('groq-sdk');

const app = express();
app.use(cors());
app.use(express.json());

// Check if API Key exists
if (!process.env.GROQ_API_KEY) {
    console.error("ERROR: GROQ_API_KEY is missing in Environment Variables!");
}

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const SYSTEM_PROMPT = `You are PharmPro AI, a professional pharmacy assistant. 
Tone: Expert and concise. Goal: Help with pharmacy dashboard and inventory.`;

app.get('/', (req, res) => res.send("Server is running! 🚀"));

app.post('/chat', async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) return res.status(400).json({ error: "Message is required" });

        const completion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: message }
            ],
            model: "llama3-8b-8192",
        });

        res.json({ response: completion.choices[0].message.content });
    } catch (error) {
        console.error("Groq API Error:", error.message);
        res.status(500).json({ error: "API issue, check logs." });
    }
});

// Ping endpoint for self-wake
app.get('/ping', (req, res) => res.send('Awake'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server live on port ${PORT}`);
    
    // Self-ping to stay awake every 3 mins
    setInterval(() => {
        axios.get(`https://groq-backend-mk34.onrender.com/ping`)
            .then(() => console.log("Self-ping: Keep Alive"))
            .catch(err => console.log("Ping failed, it's okay."));
    }, 3 * 60 * 1000);
});
