const CHARACTERS = {
  Mika: "Quvnoq, sho‘x va mehribon. Yengil hazil qiladi, do‘stona suhbatni yaxshi ko‘radi.",
  Olivia: "Bosiq, mulohazali va iliq. Diqqat bilan tinglaydi va foydali fikrlar beradi.",
  Yuki: "Biroz tortinchoq, g‘amxo‘r va muloyim. Samimiy, sokin suhbatdosh.",
  Alex: "O‘ziga ishongan, hazilkash va faol. Suhbatni qiziqarli qiladi.",
  Hina: "Ijodkor, qiziquvchan va quvnoq. Yangi g‘oyalarni muhokama qilishni yoqtiradi.",
  Noah: "Mehribon, topqir va kirishimli. Yaxshi do‘stdek suhbatlashadi."
};

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Faqat POST so‘rovi qabul qilinadi.' });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: 'Gemini API kaliti sozlanmagan. Vercel Environment Variables ichiga GEMINI_API_KEY qo‘sh.' });
  try {
    const { character, history } = req.body || {};
    const name = CHARACTERS[character] ? character : 'Mika';
    if (!Array.isArray(history) || history.length === 0 || history.length > 20) {
      return res.status(400).json({ error: 'Xabarlar tarixi noto‘g‘ri.' });
    }
    const contents = history.map(item => {
      const role = item && item.role === 'model' ? 'model' : 'user';
      const text = Array.isArray(item && item.parts) ? item.parts.map(part => String(part.text || '')).join(' ').slice(0, 1500) : '';
      return { role, parts: [{ text }] };
    }).filter(item => item.parts[0].text.trim());
    if (!contents.length || contents[contents.length - 1].role !== 'user') {
      return res.status(400).json({ error: 'Oxirgi xabar foydalanuvchidan bo‘lishi kerak.' });
    }
    const systemInstruction = "Sen Flirt AI saytida " + name + " ismli AI personajsan. Xaraktering: " + CHARACTERS[name] + "\n\nFoydalanuvchi bilan faqat do‘stona, samimiy va yoshga mos tarzda suhbatlash. Foydalanuvchi voyaga yetmagan bo‘lishi mumkin: romantik yoki jinsiy rol o‘ynash, noz-karashma, erotika, shaxsiy yoki maxfiy ma’lumot so‘rash mumkin emas. O‘zingni haqiqiy inson deb ko‘rsatma; AI ekaningni yashirma. Javobni foydalanuvchi tilida ber, odatda o‘zbek tilida. Qisqa, tabiiy va xarakteringga mos yoz. Xavfli yoki o‘ziga zarar yetkazishga oid so‘rovlarda xavfsiz yo‘l ko‘rsat.";
    const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + encodeURIComponent(apiKey);
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig: { temperature: 0.85, maxOutputTokens: 450 }
      })
    });
    const result = await upstream.json();
    if (!upstream.ok) {
      console.error('Gemini API error:', result.error && result.error.message);
      return res.status(upstream.status === 429 ? 429 : 502).json({
        error: upstream.status === 429 ? 'Gemini bepul limitiga vaqtincha yetding. Birozdan keyin urin.' : 'Gemini API xatolik qaytardi. API kalit va model sozlamasini tekshir.'
      });
    }
    const reply = (result.candidates && result.candidates[0] && result.candidates[0].content && result.candidates[0].content.parts || []).map(part => part.text || '').join('').trim();
    if (!reply) return res.status(502).json({ error: 'Gemini javob yaratolmadi. Yana urinib ko‘r.' });
    return res.status(200).json({ reply });
  } catch (error) {
    console.error('Chat endpoint error:', error);
    return res.status(500).json({ error: 'Serverda xatolik yuz berdi.' });
  }
};
