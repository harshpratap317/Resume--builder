import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const MODEL_NAME =process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

// Plain text responses (cover letters, tips, resume rewrites)
export const textModel = genAI.getGenerativeModel({ model: MODEL_NAME });

// Responses that must be valid JSON
export const jsonModel = genAI.getGenerativeModel({
  model: MODEL_NAME,
  generationConfig: { responseMimeType: "application/json" },
});

// Tolerant JSON parser (strips accidental code fences)
export function parseJson(text) {
  return JSON.parse(String(text).replace(/```(?:json)?\n?/g, "").trim());
}
