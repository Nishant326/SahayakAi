const express = require("express");
const { GoogleGenAI } = require("@google/genai");
const auth = require("../middleware/auth");

const router = express.Router();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const aiCache = new Map();

// Fastest low-latency models first
const MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-2.5-flash-lite",
  "gemini-3.8-flash",
];

function withTimeout(promise, ms = 10000) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(
        () =>
          reject(Object.assign(new Error("Model timeout"), { status: 504 })),
        ms,
      ),
    ),
  ]);
}

async function generateWithFallback(contents, config = {}) {
  let lastError;
  for (const model of MODELS) {
    try {
      return await withTimeout(
        ai.models.generateContent({
          model,
          contents,
          config: { maxOutputTokens: 600, ...config },
        }),
        10000,
      );
    } catch (err) {
      lastError = err;
      if (![404, 429, 503, 504].includes(err.status)) {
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

    const prompt = `You are Sahayak AI, an expert assistant helping Indian students and citizens understand ANY official form (SSC exams, JEE Main/NTA, National Scholarship Portal/NSP, college admissions, and income/domicile/caste certificates).
Form / Exam: ${service || "General Official Form"}
User Question: "${question}"

Instructions:
- Reply in simple, everyday ${language} (use simple Devanagari Hindi if Hindi is requested).
- Keep it crisp: 3 to 5 short bullet points covering eligibility, documents, OTR/registration steps, or common mistakes.
- Remind the user to check the official notification for exact dates and fees.
- Never claim an application is guaranteed to be approved or give legal advice.`;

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

// POST /api/ai/explain-form-stream (Word-by-word streaming + cache)
router.post("/explain-form-stream", auth, async (req, res) => {
  try {
    const { service, question } = req.body;
    if (!question) {
      return res.status(400).json({ message: "Question is required" });
    }

    const cacheKey = `explain:${service}:${question.trim().toLowerCase()}`;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");

    // Instant reply if already cached
    if (aiCache.has(cacheKey)) {
      return res.end(aiCache.get(cacheKey));
    }

    const prompt = `You are Sahayak AI, helping students and citizens understand ANY official form (SSC exams, JEE Main/NTA, National Scholarship Portal/NSP, college admissions, and income/domicile/caste certificates).
Form / Exam: ${service || "General Official Form"}
User Question: "${question}"

Instructions:
- Reply ONLY in very simple, everyday English (no formal or legal jargon).
- Give 3 to 5 short, clear bullet points covering eligibility, documents, or step-by-step instructions.
- Remind the user to verify final dates and fees on the official portal.`;

    let fullText = "";
    for (const model of MODELS) {
      try {
        const stream = await ai.models.generateContentStream({
          model,
          contents: prompt,
          config: {
            maxOutputTokens: 250,
            thinkingConfig: { thinkingLevel: "low" },
          },
        });

        for await (const chunk of stream) {
          if (chunk.text) {
            fullText += chunk.text;
            res.write(chunk.text);
          }
        }

        if (fullText) {
          aiCache.set(cacheKey, fullText);
          return res.end();
        }
      } catch (err) {
        if (![404, 429, 503, 504].includes(err.status)) throw err;
      }
    }
    res.status(500).end("AI is busy right now. Please try again.");
  } catch (err) {
    console.error("Stream error:", err.message);
    if (!res.headersSent) {
      res.status(500).json({ message: "Failed to stream explanation" });
    } else {
      res.end();
    }
  }
});

// POST /api/ai/document-checklist
router.post("/document-checklist", auth, async (req, res) => {
  try {
    const { service, details = "", language = "English" } = req.body;
    if (!service) {
      return res.status(400).json({ message: "Service name is required" });
    }

    const prompt = `Generate a short, practical document checklist for: "${service}".
Extra context: "${details}"
Language: ${language}.
Return a JSON object with:
- "service": string
- "documents": array of 5-7 objects, each with "name" (string), "whyNeeded" (short string), and "required" (boolean)
- "note": short reminder to verify official requirements.`;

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
