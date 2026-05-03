export default async function handler(req, res) {
    // CORS headers biar aman
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    
    if (req.method !== 'POST') {
        return res.status(405).json({ success: false, message: 'Method not allowed' });
    }
    
    const { name, email, subject, message } = req.body;
    
    if (!name || !email || !subject || !message) {
        return res.status(400).json({ success: false, message: 'All fields required' });
    }
    
    // Ambil dari environment variables Vercel
    const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
    const CHAT_ID = process.env.TELEGRAM_CHAT_ID;
    
    if (!BOT_TOKEN || !CHAT_ID) {
        return res.status(500).json({ success: false, message: 'Server configuration error. Please set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in Vercel.' });
    }
    
    const text = `📨 *New Message from Portfolio*\n\n👤 *Name:* ${name}\n📧 *Email:* ${email}\n📌 *Subject:* ${subject}\n💬 *Message:*\n${message}\n\n— From Rian Rifansyah Portfolio`;
    
    try {
        const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: CHAT_ID,
                text: text,
                parse_mode: 'Markdown'
            })
        });
        
        const data = await response.json();
        
        if (data.ok) {
            return res.status(200).json({ success: true, message: 'Message sent to Telegram!' });
        } else {
            console.error('Telegram API error:', data);
            return res.status(500).json({ success: false, message: 'Telegram API error: ' + (data.description || 'Unknown error') });
        }
    } catch (error) {
        console.error('Network error:', error);
        return res.status(500).json({ success: false, message: 'Network error: ' + error.message });
    }
}