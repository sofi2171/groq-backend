require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios'); // Ping ke liye zaroori hai
const { Groq } = require('groq-sdk');

const app = express();
app.use(cors());
app.use(express.json());

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

// --- Professional System Prompt ---
const SYSTEM_PROMPT = `You are PharmPro AI, the professional assistant for this Pharmacy Management System. 
Your tone is expert, concise, and helpful. Help users with inventory, sales, and stock. 
Never give medical prescriptions; always suggest consulting a doctor.`;

// --- Chat Endpoint ---
app.post('/chat', async (req, res) => {
    try {
        const { message } = req.body;
        const chatCompletion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: message }
            ],
            model: "llama3-8b-8192",
            temperature: 0.7,
        });
        res.json({ response: chatCompletion.choices[0].message.content });
    } catch (error) {
        console.error("Groq Error:", error);
        res.status(500).json({ error: "API issue, please try again." });
    }
});

// --- Health Check / Ping Endpoint ---
app.get('/ping', (req, res) => {
    res.send('Server is Awake! 🚀');
});

const PORT = process.env.PORT || 3000;
const SERVER_URL = `https://your-app-name.onrender.com/ping`; // 👈 APNA RENDER URL YAHAN DAALEIN

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    
    // --- Auto-Ping Logic (Har 3 Minute baad) ---
    setInterval(async () => {
        try {
            await axios.get(SERVER_URL);
            console.log('Self-ping successful: Keeping the server alive!');
        } catch (err) {
            console.error('Ping failed:', err.message);
        }
    }, 3 * 60 * 1000); // 3 minutes in milliseconds
});
