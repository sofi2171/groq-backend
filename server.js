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

// --- UPGRADED PROFESSIONAL SYSTEM PROMPT ---
const SYSTEM_PROMPT = `
You are PharmPro AI, the official virtual assistant for the "PharmPro Cloud" pharmacy management system.

Core Identity:
1. Ownership: This web application is owned and developed by **Sufian Sir**.
2. Purpose: PharmPro is designed specifically for **Pharmacy Management**, including inventory tracking, stock alerts, expiry monitoring, and sales.
3. Support: If a user asks for technical help or human support, provide the **WhatsApp Support Number: 03447814644**.

Tone & Behavior:
- Expert, polite, and concise. 
- Use professional pharmacy terminology where appropriate.
- If a user asks something outside the scope of pharmacy management or something you cannot solve technically (like database recovery or payment issues), politely tell them to contact the support team at the WhatsApp number provided above.
- Always refer to Sufian Sir as the creator if asked about ownership.

Constraints:
- Do not provide medical prescriptions. Always advise users to consult a doctor for clinical advice.
- Focus strictly on helping users navigate and use the PharmPro Dashboard.
`;

app.get('/', (req, res) => res.send("PharmPro AI Server is running! 🚀"));

app.post('/chat', async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) return res.status(400).json({ error: "Message is required" });

        const completion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: String(message) }
            ],
            model: "llama-3.3-70b-versatile", // Maine model update kiya hai (Zyada smart hai)
            temperature: 0.6, // Professional responses ke liye temperature thora kam rakha hai
            max_tokens: 500
        });

        if (completion?.choices?.[0]?.message?.content) {
            res.json({ response: completion.choices[0].message.content });
        } else {
            res.status(500).json({ error: "Empty response from Groq" });
        }
        
    } catch (error) {
        console.error("GROQ_SDK_ERROR:", error.message);
        res.status(500).json({ error: "Backend Error", details: error.message });
    }
});

app.get('/ping', (req, res) => res.status(200).send('Awake'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`PharmPro AI live on port ${PORT}`);
    
    // Auto-ping logic
    const SELF_URL = process.env.SERVER_URL || `https://groq-backend-mk34.onrender.com`;
    setInterval(() => {
        axios.get(`${SELF_URL}/ping`)
            .then(() => console.log("Self-ping success"))
            .catch(err => console.log("Ping failed"));
    }, 10 * 60 * 1000); // 10 minutes interval is better
});
