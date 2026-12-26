import React, { useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  Flame,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { DailyGoals, Language, LoggedMeal, NutritionAnalysis } from "../types";
import sampleBanglaMeal from "../assets/images/sample_bangla_meal_1798289907281.jpg";
import sampleChickenBowl from "../assets/images/sample_chicken_bowl_1798289907207.jpg";
import sampleNutritionLabel from "../assets/images/sample_nutrition_label_1798289908464.jpg";

interface FoodScannerProps {
  language: Language;
  loggedMeals: LoggedMeal[];
  dailyGoals: DailyGoals;
  onLogMeal: (analysis: NutritionAnalysis, multiplier: number, thumbnail?: string) => void;
  onDeleteMeal: (id: string) => void;
  onUpdateGoals: (goals: DailyGoals) => void;
}

const SAMPLE_PHOTOS = [
  {
    id: "bangla-plate",
    src: sampleBanglaMeal,
    labelBn: "মাছ, ভাত ও ডাল",
    labelEn: "Fish & Dal Plate",
  },
  {
    id: "chicken-bowl",
    src: sampleChickenBowl,
    labelBn: "চিকেন রাইস বোল",
    labelEn: "Chicken Bowl",
  },
  {
    id: "oat-label",
    src: sampleNutritionLabel,
    labelBn: "প্যাকেট লেবেল",
    labelEn: "Nutrition Label",
  },
];

async function urlToBase64(url: string): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to load sample image.");
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      const mimeType = blob.type || "image/jpeg";
      const base64 = dataUrl.split(",")[1] || "";
      resolve({ dataUrl, base64, mimeType });
    };
    reader.onerror = () => reject(new Error("Could not read image data."));
    reader.readAsDataURL(blob);
  });
}

async function compressImageFile(file: File): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 1280;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          const scale = maxSide / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas unavailable"));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        resolve({
          dataUrl,
          base64: dataUrl.split(",")[1] || "",
          mimeType: "image/jpeg",
        });
      };
      img.onerror = () => reject(new Error("Invalid image file."));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}

async function createThumbnailDataUrl(dataUrl: string): Promise<string | undefined> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxSide = 160;
      let { width, height } = img;
      if (width > maxSide || height > maxSide) {
        const scale = maxSide / Math.max(width, height);
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(undefined);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      try {
        resolve(canvas.toDataURL("image/jpeg", 0.6));
      } catch {
        resolve(undefined);
      }
    };
    img.onerror = () => resolve(undefined);
    img.src = dataUrl;
  });
}

export const FoodScanner: React.FC<FoodScannerProps> = ({
  language,
  loggedMeals,
  dailyGoals,
  onLogMeal,
  onDeleteMeal,
  onUpdateGoals,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const loggedTimerRef = useRef<number | null>(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [pendingBase64, setPendingBase64] = useState<string | null>(null);
  const [pendingMime, setPendingMime] = useState<string>("image/jpeg");
  const [portionNote, setPortionNote] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<NutritionAnalysis | null>(null);
  const [multiplier, setMultiplier] = useState<number>(1);
  const [justLogged, setJustLogged] = useState(false);

  const [editingGoals, setEditingGoals] = useState(false);
  const [goalDraft, setGoalDraft] = useState<DailyGoals>(dailyGoals);

  useEffect(() => {
    setGoalDraft(dailyGoals);
  }, [dailyGoals]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (loggedTimerRef.current !== null) {
        window.clearTimeout(loggedTimerRef.current);
      }
    };
  }, []);

  const startCamera = async (mode: "environment" | "user" = facingMode) => {
    setCameraError(null);
    setError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        language === "bn"
          ? "এই ব্রাউজারে সরাসরি ক্যামেরা পাওয়া যায়নি। ছবি আপলোড করুন।"
          : "Camera capture is unavailable here. Please upload a photo instead."
      );
      return;
    }
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setCameraError(
        language === "bn"
          ? "ক্যামেরার অনুমতি পাওয়া যায়নি। নিচে থেকে ছবি আপলোড করুন।"
          : "Camera permission denied. Please upload a photo below."
      );
    }
  };

  const captureSnapshot = () => {
    const video = videoRef.current;
    if (!video) return;
    const w = video.videoWidth || 1080;
    const h = video.videoHeight || 810;
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1280 / Math.max(w, h));
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.86);
    stopCamera();
    setPreviewUrl(dataUrl);
    setPendingBase64(dataUrl.split(",")[1] || "");
    setPendingMime("image/jpeg");
    void runAnalysis(dataUrl.split(",")[1] || "", "image/jpeg", portionNote);
  };

  const runAnalysis = async (base64: string, mimeType: string, note: string) => {
    setLoading(true);
    setError(null);
    setResult(null);
    setJustLogged(false);
    setMultiplier(1);

    try {
      const response = await fetch("/api/analyze-food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType,
          note,
        }),
      });

      const contentType = response.headers.get("content-type") || "";
      let payload: { result?: NutritionAnalysis; error?: string } = {};
      if (contentType.includes("application/json")) {
        try {
          payload = (await response.json()) as {
            result?: NutritionAnalysis;
            error?: string;
          };
        } catch {
          payload = {};
        }
      }

      if (!response.ok || !payload.result) {
        throw new Error(
          payload.error ||
            (language === "bn"
              ? "ছবি বিশ্লেষণ করা যায়নি। পরিষ্কার ছবি দিয়ে আবার চেষ্টা করুন।"
              : "Could not analyze this image. Please try again.")
        );
      }

      const r = payload.result;
      setResult({
        ...r,
        calories: Number(r.calories) || 0,
        proteinG: Number(r.proteinG) || 0,
        carbsG: Number(r.carbsG) || 0,
        fatG: Number(r.fatG) || 0,
        fiberG: Number(r.fiberG) || 0,
        sugarG: Number(r.sugarG) || 0,
        saturatedFatG: Number(r.saturatedFatG) || 0,
        sodiumMg: Number(r.sodiumMg) || 0,
        cholesterolMg: Number(r.cholesterolMg) || 0,
        ingredients: Array.isArray(r.ingredients) ? r.ingredients : [],
        micronutrients: Array.isArray(r.micronutrients) ? r.micronutrients : [],
        burnEstimate: {
          walkingMin: Number(r.burnEstimate?.walkingMin) || 0,
          runningMin: Number(r.burnEstimate?.runningMin) || 0,
          strengthMin: Number(r.burnEstimate?.strengthMin) || 0,
        },
        healthTipsEn: Array.isArray(r.healthTipsEn) ? r.healthTipsEn : [],
        healthTipsBn: Array.isArray(r.healthTipsBn) ? r.healthTipsBn : [],
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : language === "bn"
            ? "নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।"
            : "Something went wrong while analyzing the image."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError(
        language === "bn"
          ? "শুধুমাত্র খাবারের বা প্যাকেটের ছবি নির্বাচন করুন।"
          : "Please select a valid image file."
      );
      return;
    }
    try {
      stopCamera();
      const compressed = await compressImageFile(file);
      setPreviewUrl(compressed.dataUrl);
      setPendingBase64(compressed.base64);
      setPendingMime(compressed.mimeType);
      void runAnalysis(compressed.base64, compressed.mimeType, portionNote);
    } catch {
      setError(
        language === "bn" ? "ছবিটি পড়া যায়নি।" : "Could not read this image file."
      );
    }
  };

  const handleSampleClick = async (src: string) => {
    try {
      stopCamera();
      setError(null);
      const img = await urlToBase64(src);
      setPreviewUrl(img.dataUrl);
      setPendingBase64(img.base64);
      setPendingMime(img.mimeType);
      void runAnalysis(img.base64, img.mimeType, portionNote);
    } catch {
      setError(
        language === "bn" ? "স্যাম্পল ছবি লোড করা যায়নি।" : "Could not load sample image."
      );
    }
  };

  const handleLog = async () => {
    if (!result) return;
    const thumbnail = previewUrl ? await createThumbnailDataUrl(previewUrl) : undefined;
    onLogMeal(result, multiplier, thumbnail);
    setJustLogged(true);
    if (loggedTimerRef.current !== null) {
      window.clearTimeout(loggedTimerRef.current);
    }
    loggedTimerRef.current = window.setTimeout(() => {
      setJustLogged(false);
      loggedTimerRef.current = null;
    }, 2400);
  };

  const totals = loggedMeals.reduce(
    (acc, item) => ({
      calories: acc.calories + item.analysis.calories * item.multiplier,
      proteinG: acc.proteinG + item.analysis.proteinG * item.multiplier,
      carbsG: acc.carbsG + item.analysis.carbsG * item.multiplier,
      fatG: acc.fatG + item.analysis.fatG * item.multiplier,
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  );

  const scaled = (n: number) => Math.round(n * multiplier * 10) / 10;

  return (
    <div className="flex flex-col gap-10">
      {/* Clean Minimal Intro */}
      <div className="max-w-2xl">
        <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight text-balance">
          {language === "bn" ? "ফুড ও ক্যালরি স্ক্যানার" : "Food & Nutrition Scanner"}
        </h1>
        <p className="text-sm sm:text-base text-slate-400 mt-2 leading-relaxed">
          {language === "bn"
            ? "যেকোনো খাবার বা ফুড প্যাকেটের ছবি তুলুন—ক্যালরি, প্রোটিন, কার্বস, ফ্যাট ও ভিটামিনের হিসাব সাথে সাথেই পেয়ে যাবেন।"
            : "Snap or upload any meal or nutrition label for instant kcal, protein, carbs, fat, and micronutrient breakdown."}
        </p>
      </div>

      {/* Main Clean 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Camera & Upload */}
        <div className="lg:col-span-5 panel-chassis rounded-3xl p-4 sm:p-5 flex flex-col gap-4">
          {cameraOpen ? (
            <div className="relative rounded-2xl overflow-hidden bg-black panel-well aspect-[4/3]">
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className="w-full h-full object-cover"
              />
              <div className="pointer-events-none absolute inset-6 border border-[#f3f1ec]/45 rounded-xl" />
              <div className="absolute bottom-4 inset-x-4 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={stopCamera}
                  className="btn-key px-3.5 py-2 text-xs font-semibold rounded-xl"
                >
                  {language === "bn" ? "বন্ধ" : "Cancel"}
                </button>
                <button
                  type="button"
                  onClick={captureSnapshot}
                  className="btn-key-crimson px-5 py-2.5 text-sm font-bold rounded-xl flex items-center gap-2"
                >
                  <Camera className="w-4 h-4" />
                  {language === "bn" ? "ছবি তুলুন" : "Capture"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = facingMode === "environment" ? "user" : "environment";
                    setFacingMode(next);
                    void startCamera(next);
                  }}
                  className="btn-key p-2.5 rounded-xl"
                  aria-label="Switch camera"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : previewUrl ? (
            <div className="relative rounded-2xl overflow-hidden panel-well aspect-[4/3]">
              <img
                src={previewUrl}
                alt="Food preview"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
              <button
                type="button"
                onClick={() => {
                  setPreviewUrl(null);
                  setPendingBase64(null);
                  setResult(null);
                  setError(null);
                }}
                className="btn-key absolute top-3 right-3 w-9 h-9 rounded-xl flex items-center justify-center"
                aria-label="Clear photo"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                void handleFileChange(e.dataTransfer.files?.[0]);
              }}
              className="panel-well rounded-2xl p-10 text-center flex flex-col items-center justify-center gap-3 min-h-[250px] border border-dashed border-white/15"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#252a34] border border-[#c9a474]/30 flex items-center justify-center">
                <Camera className="w-7 h-7 text-[#d6b485]" />
              </div>
              <p className="text-sm font-semibold text-white">
                {language === "bn" ? "খাবার বা প্যাকেটের ছবি দিন" : "Drop a meal or packet photo"}
              </p>
              <p className="text-xs text-slate-500 font-mono">JPG · PNG · WebP</p>
            </div>
          )}

          {cameraError && (
            <p className="text-xs text-[#e5cda6] bg-[#c9a474]/10 border border-[#c9a474]/25 rounded-xl px-3.5 py-2.5">
              {cameraError}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => void startCamera(facingMode)}
              className="btn-key-white py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Camera className="w-4 h-4" />
              {language === "bn" ? "ক্যামেরা" : "Camera"}
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-key py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Upload className="w-4 h-4 text-[#d6b485]" />
              {language === "bn" ? "আপলোড" : "Upload"}
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                void handleFileChange(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>

          <div className="flex gap-2">
            <input
              id="portion-note"
              type="text"
              value={portionNote}
              onChange={(e) => setPortionNote(e.target.value)}
              placeholder={
                language === "bn"
                  ? "পরিমাণ লিখুন (যেমন: ১ প্লেট, ২ ডিম)..."
                  : "Portion note (e.g. 200g plate)..."
              }
              className="panel-well flex-1 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 rounded-xl focus:outline-none focus:border-[#c9a474]/60"
            />
            {pendingBase64 && (
              <button
                type="button"
                disabled={loading}
                onClick={() => void runAnalysis(pendingBase64, pendingMime, portionNote)}
                className="btn-key-crimson px-4 py-2.5 text-xs font-bold rounded-xl disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {language === "bn" ? "স্ক্যান" : "Re-scan"}
              </button>
            )}
          </div>

          {/* Sample Photos */}
          <div className="pt-2 border-t border-white/[0.06]">
            <p className="text-xs font-medium text-slate-400 mb-3">
              {language === "bn" ? "স্যাম্পল ছবি দিয়ে পরীক্ষা করুন" : "Try a sample photo"}
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {SAMPLE_PHOTOS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  disabled={loading}
                  onClick={() => void handleSampleClick(s.src)}
                  className="btn-key p-1.5 rounded-2xl flex flex-col gap-1.5 text-left disabled:opacity-50"
                >
                  <div className="aspect-square w-full rounded-xl overflow-hidden bg-[#0a0c12]">
                    <img
                      src={s.src}
                      alt={s.labelEn}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-[11px] font-medium text-slate-200 truncate px-0.5">
                    {language === "bn" ? s.labelBn : s.labelEn}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Clean Results */}
        <div className="lg:col-span-7">
          {loading ? (
            <div className="panel-chassis rounded-3xl p-14 flex flex-col items-center justify-center gap-3 min-h-[380px]">
              <Loader2 className="w-9 h-9 text-[#d6b485] animate-spin" />
              <p className="text-sm font-semibold text-white">
                {language === "bn" ? "ক্যালরি ও পুষ্টিগুণ হিসাব করা হচ্ছে..." : "Analyzing nutrition..."}
              </p>
            </div>
          ) : error ? (
            <div className="panel-chassis border-[#c9a474]/35 rounded-3xl p-6 text-[#e5cda6] text-sm">
              <p className="font-bold text-white mb-1">
                {language === "bn" ? "স্ক্যান করা যায়নি" : "Analysis failed"}
              </p>
              <p>{error}</p>
            </div>
          ) : result ? (
            !result.isFoodOrLabel ? (
              <div className="panel-chassis rounded-3xl p-8 text-slate-300">
                <p className="font-bold text-white mb-1">
                  {language === "bn"
                    ? "খাবার বা প্যাকেট লেবেল শনাক্ত হয়নি"
                    : "No food or nutrition label detected"}
                </p>
                <p className="text-sm text-slate-400">
                  {language === "bn"
                    ? "অনুগ্রহ করে খাবার বা নিউট্রিশন লেবেলের পরিষ্কার ছবি দিন।"
                    : "Please upload a clearer photo of food or a nutrition label."}
                </p>
              </div>
            ) : (
              <div className="panel-chassis rounded-3xl p-6 sm:p-8 flex flex-col gap-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-400 mb-1">
                      {result.servingEstimate} ·{" "}
                      {result.scanType === "nutrition_label"
                        ? language === "bn"
                          ? "প্যাকেট লেবেল"
                          : "Label"
                        : language === "bn"
                          ? "খাবার বিশ্লেষণ"
                          : "Meal"}
                    </p>
                    <h2 className="text-2xl font-bold text-white">
                      {language === "bn" ? result.dishNameBn : result.dishNameEn}
                    </h2>
                  </div>

                  <div className="key-bay flex items-center gap-1 p-1 rounded-xl">
                    {[0.5, 1, 1.5, 2].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMultiplier(m)}
                        className={`px-2.5 py-1.5 text-xs font-mono tabular-nums font-semibold rounded-lg ${
                          multiplier === m ? "btn-key-white" : "btn-key"
                        }`}
                      >
                        {m}x
                      </button>
                    ))}
                  </div>
                </div>

                {/* Recessed Backlit Macro Wells */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="panel-well rounded-2xl p-4">
                    <span className="text-xs text-slate-400 block">
                      {language === "bn" ? "ক্যালরি" : "Calories"}
                    </span>
                    <div className="mt-1 flex items-baseline gap-1">
                      <span className="text-3xl font-bold font-mono tabular-nums text-[#dfc092]">
                        {Math.round(result.calories * multiplier)}
                      </span>
                      <span className="text-xs text-slate-500">kcal</span>
                    </div>
                  </div>
                  <div className="panel-well rounded-2xl p-4">
                    <span className="text-xs text-slate-400 block">
                      {language === "bn" ? "প্রোটিন" : "Protein"}
                    </span>
                    <div className="mt-1 flex items-baseline gap-0.5">
                      <span className="text-2xl font-bold font-mono tabular-nums text-[#a7bfd8]">
                        {scaled(result.proteinG)}
                      </span>
                      <span className="text-xs text-slate-500">g</span>
                    </div>
                  </div>
                  <div className="panel-well rounded-2xl p-4">
                    <span className="text-xs text-slate-400 block">
                      {language === "bn" ? "কার্বস" : "Carbs"}
                    </span>
                    <div className="mt-1 flex items-baseline gap-0.5">
                      <span className="text-2xl font-bold font-mono tabular-nums text-[#c8bfb2]">
                        {scaled(result.carbsG)}
                      </span>
                      <span className="text-xs text-slate-500">g</span>
                    </div>
                  </div>
                  <div className="panel-well rounded-2xl p-4">
                    <span className="text-xs text-slate-400 block">
                      {language === "bn" ? "ফ্যাট" : "Fat"}
                    </span>
                    <div className="mt-1 flex items-baseline gap-0.5">
                      <span className="text-2xl font-bold font-mono tabular-nums text-slate-200">
                        {scaled(result.fatG)}
                      </span>
                      <span className="text-xs text-slate-500">g</span>
                    </div>
                  </div>
                </div>

                {/* Secondary Nutrients */}
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-4 text-sm">
                  <div>
                    <span className="text-xs text-slate-500 block">
                      {language === "bn" ? "ফাইবার" : "Fiber"}
                    </span>
                    <span className="font-mono tabular-nums text-slate-200">
                      {scaled(result.fiberG)}g
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">
                      {language === "bn" ? "সুগার" : "Sugar"}
                    </span>
                    <span className="font-mono tabular-nums text-slate-200">
                      {scaled(result.sugarG)}g
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">
                      {language === "bn" ? "স্যাচ. ফ্যাট" : "Sat. Fat"}
                    </span>
                    <span className="font-mono tabular-nums text-slate-200">
                      {scaled(result.saturatedFatG)}g
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">
                      {language === "bn" ? "সোডিয়াম" : "Sodium"}
                    </span>
                    <span className="font-mono tabular-nums text-slate-200">
                      {Math.round(result.sodiumMg * multiplier)}mg
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">
                      {language === "bn" ? "কোলেস্টেরল" : "Chol."}
                    </span>
                    <span className="font-mono tabular-nums text-slate-200">
                      {Math.round(result.cholesterolMg * multiplier)}mg
                    </span>
                  </div>
                </div>

                {/* Itemized Breakdown */}
                {result.ingredients.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-white/[0.08] text-xs text-slate-500 text-left">
                          <th className="py-2 pr-3 font-medium">
                            {language === "bn" ? "আইটেম" : "Item"}
                          </th>
                          <th className="py-2 px-2 text-right font-medium">kcal</th>
                          <th className="py-2 px-2 text-right font-medium">P</th>
                          <th className="py-2 px-2 text-right font-medium">C</th>
                          <th className="py-2 pl-2 text-right font-medium">F</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.ingredients.map((ing, i) => (
                          <tr key={i} className="border-b border-white/[0.04] last:border-b-0">
                            <td className="py-2.5 pr-3 text-slate-200">
                              <div>{language === "bn" ? ing.nameBn : ing.nameEn}</div>
                              <div className="text-xs text-slate-500">{ing.portion}</div>
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono tabular-nums text-white">
                              {Math.round(ing.calories * multiplier)}
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-400">
                              {scaled(ing.proteinG)}g
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-400">
                              {scaled(ing.carbsG)}g
                            </td>
                            <td className="py-2.5 pl-2 text-right font-mono tabular-nums text-slate-400">
                              {scaled(ing.fatG)}g
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Burn Estimate & Verdict */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400 border-t border-white/[0.08] pt-4">
                  <span className="inline-flex items-center gap-1.5 text-slate-200 font-medium">
                    <Flame className="w-3.5 h-3.5 text-[#c9a474]" />
                    {language === "bn" ? "পোড়াতে সময়:" : "Burn:"}
                  </span>
                  <span className="font-mono tabular-nums">
                    {language === "bn" ? "হাঁটা" : "Walk"} {Math.round(result.burnEstimate.walkingMin * multiplier)}m
                  </span>
                  <span className="font-mono tabular-nums">
                    {language === "bn" ? "দৌড়" : "Run"} {Math.round(result.burnEstimate.runningMin * multiplier)}m
                  </span>
                  <span className="font-mono tabular-nums">
                    {language === "bn" ? "জিম" : "Lift"} {Math.round(result.burnEstimate.strengthMin * multiplier)}m
                  </span>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">
                  {language === "bn" ? result.goalVerdictBn : result.goalVerdictEn}
                </p>

                <button
                  type="button"
                  onClick={() => void handleLog()}
                  className={`w-full py-3.5 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 ${
                    justLogged ? "btn-key-emerald" : "btn-key-white"
                  }`}
                >
                  {justLogged ? (
                    <>
                      <Check className="w-4 h-4" />
                      {language === "bn" ? "যুক্ত হয়েছে" : "Logged"}
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      {language === "bn"
                        ? `আজকের খাবারে যোগ করুন (${Math.round(result.calories * multiplier)} kcal)`
                        : `Log meal (${Math.round(result.calories * multiplier)} kcal)`}
                    </>
                  )}
                </button>
              </div>
            )
          ) : (
            <div className="panel-chassis rounded-3xl p-12 flex flex-col items-center justify-center text-center min-h-[380px] gap-2.5">
              <div className="w-12 h-12 rounded-2xl panel-well flex items-center justify-center mb-1">
                <Flame className="w-5 h-5 text-[#c9a474]" />
              </div>
              <p className="text-base font-bold text-white">
                {language === "bn" ? "ফলাফল এখানে দেখা যাবে" : "Results will appear here"}
              </p>
              <p className="text-sm text-slate-400 max-w-sm">
                {language === "bn"
                  ? "ক্যামেরা খুলুন, ছবি আপলোড করুন অথবা বাম পাশের স্যাম্পল ছবিতে ক্লিক করুন।"
                  : "Capture a meal, upload a label, or click any sample photo on the left."}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Machined Daily Nutrition Console */}
      <div className="panel-chassis rounded-3xl p-6 sm:p-8 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-white tracking-tight">
            {language === "bn" ? "আজকের ক্যালরি হিসাব" : "Today's totals"}
          </h2>
          <button
            type="button"
            onClick={() => setEditingGoals((e) => !e)}
            className="btn-key px-3.5 py-1.5 rounded-xl text-xs font-semibold"
          >
            {editingGoals
              ? language === "bn"
                ? "বন্ধ করুন"
                : "Close"
              : language === "bn"
                ? "লক্ষ্য পরিবর্তন"
                : "Edit goals"}
          </button>
        </div>

        {editingGoals && (
          <div className="panel-well rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-5 gap-3 items-end">
            {(
              [
                ["calories", language === "bn" ? "ক্যালরি" : "Calories"],
                ["proteinG", language === "bn" ? "প্রোটিন (g)" : "Protein (g)"],
                ["carbsG", language === "bn" ? "কার্বস (g)" : "Carbs (g)"],
                ["fatG", language === "bn" ? "ফ্যাট (g)" : "Fat (g)"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="text-xs text-slate-400 flex flex-col gap-1.5">
                <span>{label}</span>
                <input
                  type="number"
                  min={10}
                  value={goalDraft[key]}
                  onChange={(e) =>
                    setGoalDraft((d) => ({ ...d, [key]: Math.max(0, Number(e.target.value) || 0) }))
                  }
                  className="px-3 py-2 text-sm font-mono tabular-nums bg-[#12151b] border border-white/10 text-white rounded-xl focus:outline-none focus:border-[#c9a474]/60"
                />
              </label>
            ))}
            <button
              type="button"
              onClick={() => {
                onUpdateGoals(goalDraft);
                setEditingGoals(false);
              }}
              className="btn-key-crimson py-2.5 px-4 rounded-xl text-xs font-bold"
            >
              {language === "bn" ? "সেভ" : "Save"}
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {[
            {
              label: language === "bn" ? "ক্যালরি" : "Calories",
              value: Math.round(totals.calories),
              goal: dailyGoals.calories,
              unit: "kcal",
              color: "bg-[#c9a474]",
            },
            {
              label: language === "bn" ? "প্রোটিন" : "Protein",
              value: Math.round(totals.proteinG),
              goal: dailyGoals.proteinG,
              unit: "g",
              color: "bg-[#8ca6c2]",
            },
            {
              label: language === "bn" ? "কার্বস" : "Carbs",
              value: Math.round(totals.carbsG),
              goal: dailyGoals.carbsG,
              unit: "g",
              color: "bg-[#b8afa2]",
            },
            {
              label: language === "bn" ? "ফ্যাট" : "Fat",
              value: Math.round(totals.fatG),
              goal: dailyGoals.fatG,
              unit: "g",
              color: "bg-slate-400",
            },
          ].map((stat) => {
            const pct = stat.goal > 0 ? Math.min(100, Math.round((stat.value / stat.goal) * 100)) : 0;
            return (
              <div key={stat.label} className="panel-well rounded-2xl p-3.5 flex flex-col gap-2.5">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="text-slate-400 font-medium">{stat.label}</span>
                  <span className="font-mono tabular-nums text-slate-500">
                    <strong className="text-white">{stat.value}</strong>/{stat.goal} {stat.unit}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-black/70 border border-white/[0.06] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${stat.color} transition-all duration-300`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {loggedMeals.length > 0 && (
          <div className="divide-y divide-white/[0.06] border-t border-white/[0.08] pt-2">
            {loggedMeals.map((meal) => (
              <div key={meal.id} className="flex items-center justify-between gap-3 py-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  {meal.thumbnail ? (
                    <img
                      src={meal.thumbnail}
                      alt={meal.analysis.dishNameEn}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-lg object-cover border border-white/10 shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-lg bg-white/5 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {language === "bn" ? meal.analysis.dishNameBn : meal.analysis.dishNameEn}
                      {meal.multiplier !== 1 && (
                        <span className="text-xs font-mono text-slate-500 ml-1.5">
                          ({meal.multiplier}x)
                        </span>
                      )}
                    </p>
                    <p className="text-xs font-mono tabular-nums text-slate-400">
                      {Math.round(meal.analysis.calories * meal.multiplier)} kcal · P{" "}
                      {Math.round(meal.analysis.proteinG * meal.multiplier)}g · C{" "}
                      {Math.round(meal.analysis.carbsG * meal.multiplier)}g · F{" "}
                      {Math.round(meal.analysis.fatG * meal.multiplier)}g
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteMeal(meal.id)}
                  className="btn-key w-9 h-9 rounded-xl flex items-center justify-center hover:text-[#e5cda6] shrink-0"
                  aria-label="Remove meal"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
