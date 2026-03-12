require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { Groq } = require('groq-sdk');

const app = express();
app.use(cors());
app.use(express.json());

const apiKey = process.env.GROQ_API_KEY;
const groq = new Groq({ apiKey });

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
                { role: "user", content: String(message) }
            ],
            // FIXED: Using Llama 3.1 which is current and supported
            model: "llama-3.1-8b-instant", 
            temperature: 0.7,
        });

        if (completion && completion.choices && completion.choices[0]) {
            res.json({ response: completion.choices[0].message.content });
        } else {
            res.status(500).json({ error: "Empty response from Groq" });
        }
        
    } catch (error) {
        console.error("GROQ_SDK_ERROR:", error.message);
        res.status(500).json({ error: "Backend Error", details: error.message });
    }
});

app.get('/ping', (req, res) => res.send('Awake'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server live on port ${PORT}`);
    setInterval(() => {
        axios.get(`https://groq-backend-mk34.onrender.com/ping`)
            .then(() => console.log("Self-ping success"))
            .catch(err => console.log("Ping failed"));
    }, 3 * 60 * 1000);
});
