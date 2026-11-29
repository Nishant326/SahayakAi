const express = require("express");
const { GoogleGenAI } = require("@google/genai");
const auth = require("../middleware/auth");

const router = express.Router();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODELS = [
  "gemini-3.8-flash",
  "gemini-3-flash-preview",
  "gemini-3.1-flash-lite",
];

async function generateWithFallback(contents, config = {}) {
  let lastError;
  for (const model of MODELS) {
    try {
      return await ai.models.generateContent({ model, contents, config });
    } catch (err) {
      lastError = err;
      if (err.status !== 503 && err.status !== 429 && err.status !== 404) {
        throw err;
      }
    }
  }
  throw lastError;
}

// POST /api/ai/explain-form
router.post("/explain-form", auth, async (req, res) => {
  try {
    const { service, question, language = "English" } = req.body;
    if (!question) {
      return res.status(400).json({ message: "Question is required" });
    }

    const prompt = `You are Sahayak AI, a helpful assistant for students and citizens filling out official forms.
Service/Form: ${service || "General Form"}
User question or form field: "${question}"
Reply in simple, everyday ${language} (use simple Hindi in Devanagari if Hindi is requested).
Keep it short (3-5 bullet points max), clear, and easy to understand.
Do not give legal advice or claim an application will be approved.`;

    const response = await generateWithFallback(prompt);

    res.json({
      explanation: response.text,
      disclaimer:
        "AI guidance only. Always verify official scheme instructions before submitting.",
    });
  } catch (err) {
    console.error("Gemini explain error:", err.message);
    res
      .status(500)
      .json({ message: "Failed to generate explanation", error: err.message });
  }
});

// POST /api/ai/document-checklist
router.post("/document-checklist", auth, async (req, res) => {
  try {
    const { service, details = "", language = "English" } = req.body;
    if (!service) {
      return res.status(400).json({ message: "Service name is required" });
    }

    const prompt = `You are Sahayak AI, an expert assistant helping Indian students and citizens understand ANY official form (SSC exams, JEE Main/NTA, National Scholarship Portal/NSP, college admissions, and income/domicile/caste certificates).
Form / Exam: ${service || "General Official Form"}
User Question: "${question}"

Instructions:
- Reply in simple, everyday ${language} (use simple Devanagari Hindi if Hindi is requested).
- Cover the exact answer clearly in 3 to 6 short bullet points (eligibility, required documents, OTR/registration steps, or common mistakes).
- Remind the user to check the official notification for exact dates and fees.
- Never claim an application is guaranteed to be approved or give legal advice.`;

    const response = await generateWithFallback(prompt, {
      responseMimeType: "application/json",
    });

    const checklist = JSON.parse(response.text);
    res.json(checklist);
  } catch (err) {
    console.error("Gemini checklist error:", err.message);
    res
      .status(500)
      .json({ message: "Failed to generate checklist", error: err.message });
  }
});

module.exports = router;
