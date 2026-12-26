// server.ts
import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// server/gemini.ts
import { GoogleGenAI } from "@google/genai";
var cachedClient = null;
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in the server environment.");
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } }
    });
  }
  return cachedClient;
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var app = express();
var PORT = Number(process.env.PORT) || 3e3;
app.use(express.json({ limit: "15mb" }));
app.use(
  (err, _req, res, next) => {
    if (err?.type === "entity.parse.failed" || err?.status === 400) {
      res.status(400).json({ error: "Invalid request payload." });
      return;
    }
    if (err?.type === "entity.too.large" || err?.status === 413) {
      res.status(413).json({ error: "Image is too large. Please upload a photo under 10 MB." });
      return;
    }
    next(err);
  }
);
var ALLOWED_MIME_TYPES = /* @__PURE__ */ new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif"
]);
var NUTRITION_SCHEMA = {
  type: "object",
  properties: {
    isFoodOrLabel: {
      type: "boolean",
      description: "True if the image shows food, a drink, meal, ingredients, or a nutrition facts packet/label."
    },
    scanType: {
      type: "string",
      enum: ["meal", "nutrition_label", "packaged_food"],
      description: "Whether the photo is a meal/food plate, a close-up nutrition facts label, or packaged food."
    },
    dishNameEn: { type: "string", description: "Clear food/product name in English." },
    dishNameBn: { type: "string", description: "Clear food/product name in Bengali." },
    servingEstimate: {
      type: "string",
      description: "Estimated serving size or printed serving size (e.g. '1 bowl (~320g)' or '1 bar (60g)')."
    },
    confidence: {
      type: "string",
      enum: ["high", "medium", "low"],
      description: "Confidence level in the nutritional calculation."
    },
    calories: { type: "number", description: "Total estimated or printed calories in kcal." },
    proteinG: { type: "number", description: "Protein in grams." },
    carbsG: { type: "number", description: "Total carbohydrates in grams." },
    fatG: { type: "number", description: "Total fat in grams." },
    fiberG: { type: "number", description: "Dietary fiber in grams." },
    sugarG: { type: "number", description: "Total sugars in grams." },
    saturatedFatG: { type: "number", description: "Saturated fat in grams." },
    sodiumMg: { type: "number", description: "Sodium in milligrams." },
    cholesterolMg: { type: "number", description: "Cholesterol in milligrams." },
    ingredients: {
      type: "array",
      description: "Individual visible food items on the plate or key ingredients from the label.",
      items: {
        type: "object",
        properties: {
          nameEn: { type: "string" },
          nameBn: { type: "string" },
          portion: { type: "string" },
          calories: { type: "number" },
          proteinG: { type: "number" },
          carbsG: { type: "number" },
          fatG: { type: "number" }
        },
        required: ["nameEn", "nameBn", "portion", "calories", "proteinG", "carbsG", "fatG"]
      }
    },
    micronutrients: {
      type: "array",
      description: "Notable vitamins and minerals (up to 6).",
      items: {
        type: "object",
        properties: {
          nameEn: { type: "string" },
          nameBn: { type: "string" },
          amount: { type: "string" },
          dailyValuePct: { type: "number" }
        },
        required: ["nameEn", "nameBn", "amount", "dailyValuePct"]
      }
    },
    burnEstimate: {
      type: "object",
      properties: {
        walkingMin: { type: "number", description: "Brisk walking minutes to burn these calories (~4.5 kcal/min)." },
        runningMin: { type: "number", description: "Jogging/running minutes to burn these calories (~10 kcal/min)." },
        strengthMin: { type: "number", description: "Strength training minutes to burn these calories (~6 kcal/min)." }
      },
      required: ["walkingMin", "runningMin", "strengthMin"]
    },
    goalVerdictEn: {
      type: "string",
      description: "Concise 1-2 sentence fitness verdict (e.g. high protein, balanced meal, watch sodium/sugar) in English."
    },
    goalVerdictBn: {
      type: "string",
      description: "Concise 1-2 sentence fitness verdict in natural Bengali."
    },
    healthTipsEn: {
      type: "array",
      items: { type: "string" },
      description: "2-3 concise practical nutrition notes in English."
    },
    healthTipsBn: {
      type: "array",
      items: { type: "string" },
      description: "2-3 concise practical nutrition notes in Bengali."
    }
  },
  required: [
    "isFoodOrLabel",
    "scanType",
    "dishNameEn",
    "dishNameBn",
    "servingEstimate",
    "confidence",
    "calories",
    "proteinG",
    "carbsG",
    "fatG",
    "fiberG",
    "sugarG",
    "saturatedFatG",
    "sodiumMg",
    "cholesterolMg",
    "ingredients",
    "micronutrients",
    "burnEstimate",
    "goalVerdictEn",
    "goalVerdictBn",
    "healthTipsEn",
    "healthTipsBn"
  ]
};
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.post("/api/analyze-food", async (req, res) => {
  try {
    const { imageBase64, mimeType, note } = req.body ?? {};
    if (!imageBase64 || typeof imageBase64 !== "string") {
      res.status(400).json({ error: "Please provide a valid food or nutrition label image." });
      return;
    }
    const cleanedBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, "").trim();
    if (!cleanedBase64 || cleanedBase64.length < 100) {
      res.status(400).json({ error: "The uploaded image appears empty or corrupted." });
      return;
    }
    if (cleanedBase64.length > 14e6) {
      res.status(413).json({ error: "Image is too large. Please upload a photo under 10 MB." });
      return;
    }
    const normalizedMime = typeof mimeType === "string" && ALLOWED_MIME_TYPES.has(mimeType.toLowerCase()) ? mimeType.toLowerCase() === "image/jpg" ? "image/jpeg" : mimeType.toLowerCase() : "image/jpeg";
    const safeNote = typeof note === "string" ? note.trim().slice(0, 240) : "";
    const prompt = [
      "Analyze this image carefully for a fitness nutrition tracker.",
      "If it shows a printed Nutrition Facts label or food packet, transcribe the exact printed numbers per serving first (and mention servings/net weight clearly). If the image shows a cooked meal, whole foods, Bengali/South Asian dish, snack, or drink, estimate portion sizes visually and calculate realistic calories (kcal) and macros carefully.",
      "Include itemized breakdown for each visible food item on the plate (or the major macronutrient/ingredient sources on the label).",
      "Provide accurate Bengali (\u09AC\u09BE\u0982\u09B2\u09BE) translations for dishNameBn, ingredient names, micronutrient names, goalVerdictBn, and healthTipsBn.",
      "If the image is NOT food, drink, or a nutrition packet/label, set isFoodOrLabel to false and use 0 for numeric values.",
      safeNote ? `Additional user note about portion or packet: "${safeNote}"` : ""
    ].filter(Boolean).join("\n\n");
    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      system_instruction: "You are a precise sports dietitian and OCR nutrition label reader. Return strictly valid JSON matching the requested schema. Double-check that (proteinG * 4 + carbsG * 4 + fatG * 9) is broadly consistent with total calories unless fiber/sugar alcohols explain a small difference. Never fabricate label numbers when text is legible \u2014 read them verbatim.",
      input: [
        {
          type: "image",
          mime_type: normalizedMime,
          data: cleanedBase64
        },
        {
          type: "text",
          text: prompt
        }
      ],
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: NUTRITION_SCHEMA
      },
      generation_config: {
        thinking_level: "low"
      },
      store: false
    });
    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: "No analysis output was returned. Please try another photo." });
      return;
    }
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      res.status(502).json({ error: "Could not parse the nutrition breakdown. Please try again with a clearer image." });
      return;
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      res.status(502).json({ error: "Unexpected analysis response. Please try again." });
      return;
    }
    res.json({ result: parsed });
  } catch (err) {
    const errorObj = err;
    const status = typeof errorObj?.status === "number" ? errorObj.status : 500;
    const message = errorObj?.message || "Failed to analyze food image.";
    if (status === 429 || message.includes("RESOURCE_EXHAUSTED")) {
      res.status(429).json({
        error: "Rate limit reached. Please wait a moment and try scanning again, or check your API key quota in Settings > Secrets."
      });
      return;
    }
    if (status === 401 || status === 403 || message.includes("API_KEY_INVALID") || message.includes("GEMINI_API_KEY")) {
      res.status(503).json({
        error: "Gemini API key is missing or invalid. Please check Settings > Secrets."
      });
      return;
    }
    res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
  }
});
async function startServer() {
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MuscleAtlas server running on http://localhost:${PORT}`);
  });
}
startServer();
