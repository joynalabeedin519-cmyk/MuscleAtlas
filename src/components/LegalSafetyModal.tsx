import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Database,
  FileText,
  Lock,
  ShieldCheck,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { Language } from "../types";

export type LegalDocId = "privacy" | "safety" | "nutrition" | "terms" | "data";

interface LegalSafetyModalProps {
  activeDoc: LegalDocId | null;
  language: Language;
  savedMealsCount: number;
  savedWorkoutsCount: number;
  onSelectDoc: (doc: LegalDocId) => void;
  onClose: () => void;
  onClearDeviceData: () => void;
}

interface SectionBlock {
  headingBn: string;
  headingEn: string;
  bodyBn: string;
  bodyEn: string;
  bulletsBn?: string[];
  bulletsEn?: string[];
}

const DOC_META: Record<
  LegalDocId,
  {
    labelBn: string;
    labelEn: string;
    titleBn: string;
    titleEn: string;
    subtitleBn: string;
    subtitleEn: string;
    Icon: React.FC<{ className?: string }>;
    sections: SectionBlock[];
  }
> = {
  privacy: {
    labelBn: "প্রাইভেসি",
    labelEn: "Privacy",
    titleBn: "প্রাইভেসি পলিসি",
    titleEn: "Privacy Policy",
    subtitleBn: "আপনার তথ্য ও ছবি কীভাবে ব্যবহৃত এবং সুরক্ষিত থাকে।",
    subtitleEn: "How your data, camera permissions, and photos are handled.",
    Icon: Lock,
    sections: [
      {
        headingBn: "১. কোনো অ্যাকাউন্ট বা ব্যক্তিগত তথ্য সংগ্রহ নয়",
        headingEn: "1. No Account or Personal Profile Required",
        bodyBn:
          "MuscleAtlas ব্যবহার করতে কোনো নাম, ফোন নম্বর, ঠিকানা বা পাসওয়ার্ড দিয়ে অ্যাকাউন্ট খুলতে হয় না। আপনার ওয়ার্কআউট লগ, ভাষা পছন্দ, প্রতিদিনের ক্যালরি লক্ষ্য এবং খাবারের ইতিহাস শুধুমাত্র আপনার নিজের ব্রাউজারের লোকাল স্টোরেজে (localStorage) সংরক্ষিত থাকে।",
        bodyEn:
          "MuscleAtlas does not require account registration, names, phone numbers, or passwords. Your workout log, language preference, daily macro goals, and saved meals stay locally inside your own browser storage (localStorage).",
      },
      {
        headingBn: "২. ক্যামেরা ও ফুড স্ক্যানারের ছবি",
        headingEn: "2. Camera & Food Scanner Photos",
        bodyBn:
          "আপনি নিজে ক্যামেরা চালু করলে বা ছবি আপলোড করলেই কেবল ছবি প্রক্রিয়াকরণ করা হয়।",
        bodyEn:
          "Photos are accessed only when you explicitly open the camera or upload an image.",
        bulletsBn: [
          "স্ক্যান করা ছবি ক্যালরি ও পুষ্টিগুণ বিশ্লেষণের জন্য নিরাপদভাবে সার্ভারে পাঠানো হয় এবং বিশ্লেষণ শেষে সার্ভারে স্থায়ীভাবে সংরক্ষণ করা হয় না।",
          "লগ করা খাবারের ছোট থাম্বনেইল কেবল আপনার নিজের ডিভাইসেই জমা থাকে।",
          "আপনার কোনো ছবি বিজ্ঞাপন, প্রোফাইলিং বা তৃতীয় পক্ষের কাছে বিক্রি করা হয় না।",
        ],
        bulletsEn: [
          "Scanned photos are sent to the server strictly to calculate nutrition estimates and are not permanently stored on the server.",
          "Small compressed thumbnails of logged meals stay strictly on your own device.",
          "No images or logs are sold or shared for advertising or third-party tracking.",
        ],
      },
      {
        headingBn: "৩. ব্রাউজার স্টোরেজ ও নিয়ন্ত্রণ",
        headingEn: "3. Local Storage & User Control",
        bodyBn:
          "এই অ্যাপ কোনো বিজ্ঞাপনী ট্র্যাকার ব্যবহার করে না। আপনি চাইলে যেকোনো সময় 'ডেটা নিয়ন্ত্রণ' ট্যাব থেকে আপনার ডিভাইসে থাকা সব লগ ও লক্ষ্য এক ক্লিকে মুছে ফেলতে পারবেন।",
        bodyEn:
          "This app does not use advertising trackers. You can delete all locally saved logs, meals, and goals at any time from the Data & Storage tab.",
      },
    ],
  },
  safety: {
    labelBn: "সেফটি",
    labelEn: "Safety",
    titleBn: "স্বাস্থ্য ও ব্যায়াম নিরাপত্তা সতর্কতা",
    titleEn: "Fitness & Health Safety Disclaimer",
    subtitleBn: "ব্যায়াম শুরু করার আগে এই জরুরি সতর্কতাগুলো অবশ্যই পড়ে নিন।",
    subtitleEn: "Please read these important health and injury-prevention guidelines before training.",
    Icon: ShieldCheck,
    sections: [
      {
        headingBn: "১. চিকিৎসকীয় পরামর্শের বিকল্প নয়",
        headingEn: "1. Not Medical or Professional Coaching Advice",
        bodyBn:
          "MuscleAtlas-এর ৩ডি টিউটোরিয়াল, পেশির তথ্য ও গাইডগুলো শুধুমাত্র শিক্ষামূলক ও সাধারণ ফিটনেস রেফারেন্স হিসেবে তৈরি। এটি কোনো চিকিৎসক, ফিজিওথেরাপিস্ট বা সার্টিফায়েড পার্সোনাল ট্রেনারের বিকল্প নয়।",
        bodyEn:
          "All 3D tutorials, muscle maps, and form cues in MuscleAtlas are provided strictly for educational and general fitness reference. They do not replace advice from a physician, physiotherapist, or certified personal trainer.",
      },
      {
        headingBn: "২. কারা আগে ডাক্তারের পরামর্শ নেবেন",
        headingEn: "2. Consult a Doctor First If You Have Conditions",
        bulletsBn: [
          "হৃদরোগ, উচ্চ রক্তচাপ, শ্বাসকষ্ট, ডায়াবেটিস বা দীর্ঘমেয়াদী কোনো শারীরিক সমস্যা থাকলে।",
          "কোমর, হাঁটু, কাঁধ, ঘাড় বা মেরুদণ্ডে পুরোনো ইনজুরি বা ব্যথা থাকলে।",
          "গর্ভাবস্থা, অস্ত্রোপচার-পরবর্তী সময় বা দীর্ঘদিন ব্যায়াম না করার পর পুনরায় শুরু করলে।",
        ],
        bulletsEn: [
          "Heart conditions, high blood pressure, asthma, diabetes, or any chronic medical condition.",
          "Existing joint, knee, shoulder, neck, or spinal injuries or recurring pain.",
          "Pregnancy, post-surgery recovery, or returning to training after a long break.",
        ],
        bodyBn: "",
        bodyEn: "",
      },
      {
        headingBn: "৩. জিমের নিরাপদ নিয়মাবলি",
        headingEn: "3. Safe Training Checklist",
        bulletsBn: [
          "প্রতিটি সেশনের আগে ৫–১০ মিনিট হালকা ওয়ার্ম-আপ ও জয়েন্ট মোবিলিটি করুন এবং শেষে কুল-ডাউন স্ট্রেচ করুন।",
          "হঠাৎ তীব্র ব্যথা, মাথা ঘোরা, বুকে চাপ বা শ্বাসকষ্ট অনুভব করলে সাথে সাথে ব্যায়াম বন্ধ করুন এবং চিকিৎসা নিন।",
          "ভারী ওজন তোলার আগে হালকা ওজন দিয়ে সঠিক ফর্ম ও গ্রিপ শিখে নিন; বেঞ্চ প্রেস বা স্কোয়াটে স্পটার ও সেফটি বার ব্যবহার করুন।",
          "পেশির স্বাভাবিক বৃদ্ধির জন্য পর্যাপ্ত পানি পান, পুষ্টিকর খাবার ও বিশ্রাম (ঘুম) নিশ্চিত করুন।",
        ],
        bulletsEn: [
          "Warm up for 5–10 minutes with light movement and joint mobility before lifting, and cool down afterward.",
          "Stop immediately and seek medical care if you feel sharp pain, dizziness, chest pressure, or unusual shortness of breath.",
          "Master form and grip with light weights before progressing; use spotters and safety pins for heavy barbell lifts.",
          "Prioritize hydration, recovery days, and quality sleep alongside progressive training.",
        ],
        bodyBn: "",
        bodyEn: "",
      },
    ],
  },
  nutrition: {
    labelBn: "নিউট্রিশন সতর্কতা",
    labelEn: "Nutrition Notice",
    titleBn: "ফুড স্ক্যানার ও পুষ্টি সতর্কতা",
    titleEn: "Food Scanner & Nutrition Disclaimer",
    subtitleBn: "এআই ক্যালরি হিসাব ও অ্যালার্জি সংক্রান্ত জরুরি তথ্য।",
    subtitleEn: "Important limits about AI calorie estimates and food allergens.",
    Icon: UtensilsCrossed,
    sections: [
      {
        headingBn: "১. আনুমানিক হিসাব, মেডিকেল পরিমাপ নয়",
        headingEn: "1. Estimates Only, Not Clinical Measurements",
        bodyBn:
          "খাবারের ছবি থেকে পাওয়া ক্যালরি, প্রোটিন, কার্বস, ফ্যাট ও অন্যান্য পুষ্টিগুণ স্বয়ংক্রিয়ভাবে অনুমান করা হয়। রান্নায় ব্যবহৃত তেল, মসলা, চিনি ও খাবারের প্রকৃত ওজন অনুযায়ী আসল মান কমবেশি হতে পারে।",
        bodyEn:
          "Calories, protein, carbs, fat, and micronutrients generated from photos are automated estimates. Actual values can vary depending on cooking oils, sauces, hidden sugars, and true portion weight.",
      },
      {
        headingBn: "২. অ্যালার্জি ও প্যাকেট লেবেল যাচাই",
        headingEn: "2. Always Check Allergens & Printed Labels",
        bodyBn:
          "বাদাম, দুগ্ধজাত পণ্য, ডিম, গ্লুটেন, সিফুড বা অন্য কোনো খাবারে অ্যালার্জি থাকলে শুধুমাত্র স্ক্যানারের ওপর নির্ভর করবেন না। সবসময় আসল প্যাকেটের উপাদান তালিকা ও মেয়াদোত্তীর্ণের তারিখ নিজ চোখে যাচাই করুন।",
        bodyEn:
          "Never rely solely on the scanner for allergen safety (nuts, dairy, eggs, gluten, shellfish, etc.). Always inspect the physical package ingredients list and expiration date yourself.",
      },
      {
        headingBn: "৩. বিশেষ ডায়েট ও স্বাস্থ্য অবস্থা",
        headingEn: "3. Special Diets & Medical Nutrition",
        bodyBn:
          "ডায়াবেটিস, কিডনি রোগ, কোলেস্টেরল বা বিশেষ মেডিকেল ডায়েটের ক্ষেত্রে একজন রেজিস্টার্ড পুষ্টিবিদ বা চিকিৎসকের পরামর্শ অনুযায়ী দৈনিক ক্যালরি ও ম্যাক্রো লক্ষ্য নির্ধারণ করুন।",
        bodyEn:
          "If you manage diabetes, kidney disease, heart conditions, or eating-related health concerns, set your nutrition targets with a qualified doctor or registered dietitian.",
      },
    ],
  },
  terms: {
    labelBn: "শর্তাবলি",
    labelEn: "Terms",
    titleBn: "ব্যবহারের শর্তাবলি",
    titleEn: "Terms of Use",
    subtitleBn: "MuscleAtlas ব্যবহারের সাধারণ নিয়ম ও দায়বদ্ধতার সীমা।",
    subtitleEn: "General terms, acceptable use, and limitation of liability.",
    Icon: FileText,
    sections: [
      {
        headingBn: "১. গ্রহণযোগ্য ব্যবহার",
        headingEn: "1. Personal & Educational Use",
        bodyBn:
          "MuscleAtlas ব্যক্তিগত ফিটনেস শেখা, ব্যায়ামের সঠিক ফর্ম দেখা, ওয়ার্কআউট ট্র্যাক করা এবং সাধারণ পুষ্টি ধারণা পাওয়ার জন্য উন্মুক্ত। অ্যাপটির কনটেন্ট, ৩ডি ভিজ্যুয়াল বা ডিজাইন অনুমতি ছাড়া বাণিজ্যিকভাবে পুনর্ব্যবহার করা যাবে না।",
        bodyEn:
          "MuscleAtlas is provided for personal fitness learning, form reference, workout tracking, and general nutrition awareness. Content, 3D visuals, and interface design may not be copied or redistributed commercially without permission.",
      },
      {
        headingBn: "২. দায়বদ্ধতার সীমা",
        headingEn: "2. Limitation of Liability",
        bodyBn:
          "নিজের শারীরিক সক্ষমতার বাইরে ওজন তোলা, ভুল ফর্মে ব্যায়াম করা বা স্ক্যানারের আনুমানিক তথ্যের ওপর ভিত্তি করে সিদ্ধান্ত নেওয়ার ফলে কোনো ইনজুরি বা স্বাস্থ্যগত সমস্যা ঘটলে তার দায় ব্যবহারকারীর নিজের ওপর বর্তাবে। সর্বদা নিরাপদ সীমার মধ্যে থেকে অনুশীলন করুন।",
        bodyEn:
          "MuscleAtlas is not liable for injuries, losses, or health issues resulting from self-guided training, lifting beyond safe capacity, or reliance on estimated nutrition values. Always train responsibly within your ability.",
      },
      {
        headingBn: "৩. সেবায় পরিবর্তন ও আপডেট",
        headingEn: "3. Updates & Availability",
        bodyBn:
          "অ্যাপের ফিচার, ব্যায়ামের তালিকা, ৩ডি টিউটোরিয়াল এবং নীতিমালা সময়মতো উন্নত ও হালনাগাদ করা হতে পারে। কোনো বাহ্যিক নেটওয়ার্ক বা সার্ভিস ত্রুটির কারণে সাময়িকভাবে ফুড স্ক্যানার বন্ধ থাকতে পারে।",
        bodyEn:
          "Features, exercise entries, 3D tutorials, and these policies may be updated periodically to improve accuracy and safety. The food scanner may occasionally be unavailable due to network or upstream service limits.",
      },
      {
        headingBn: "৪. মেধাস্বত্ব ও কপিরাইট",
        headingEn: "4. Copyright & Ownership",
        bodyBn:
          "© ২০২৬ MuscleAtlas। সর্বস্বত্ব সংরক্ষিত। অ্যাপের নাম, লোগো, ডিজাইন ও ইন্টারঅ্যাক্টিভ অভিজ্ঞতা MuscleAtlas-এর নিজস্ব।",
        bodyEn:
          "© 2026 MuscleAtlas. All rights reserved. The brand name, logo, layout, and interactive anatomy experience belong to MuscleAtlas.",
      },
    ],
  },
  data: {
    labelBn: "ডেটা নিয়ন্ত্রণ",
    labelEn: "Data & Storage",
    titleBn: "ডেটা ও নিরাপত্তা নিয়ন্ত্রণ",
    titleEn: "Data & Privacy Controls",
    subtitleBn: "আপনার ডিভাইসে সংরক্ষিত তথ্য দেখুন বা নিরাপদভাবে মুছে ফেলুন।",
    subtitleEn: "Review or reset information stored locally in this browser.",
    Icon: Database,
    sections: [
      {
        headingBn: "আপনার ডিভাইসে বর্তমানে যা সংরক্ষিত আছে",
        headingEn: "What Is Currently Stored on Your Device",
        bodyBn:
          "সব তথ্য শুধুমাত্র এই ব্রাউজারেই আছে। ব্রাউজারের ক্যাশ/ডেটা মুছলে অথবা নিচের বোতামে ক্লিক করলে এগুলো স্থায়ীভাবে মুছে যাবে।",
        bodyEn:
          "Everything below lives only in this browser. Clearing browser storage or using the reset button below removes it permanently.",
      },
    ],
  },
};

const TAB_ORDER: LegalDocId[] = ["privacy", "safety", "nutrition", "terms", "data"];

export const LegalSafetyModal: React.FC<LegalSafetyModalProps> = ({
  activeDoc,
  language,
  savedMealsCount,
  savedWorkoutsCount,
  onSelectDoc,
  onClose,
  onClearDeviceData,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [clearedDone, setClearedDone] = useState(false);

  useEffect(() => {
    setConfirmReset(false);
    setClearedDone(false);
  }, [activeDoc]);

  useEffect(() => {
    if (!activeDoc) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeDoc, onClose]);

  if (!activeDoc) return null;

  const doc = DOC_META[activeDoc];
  const HeaderIcon = doc.Icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/84"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col panel-chassis rounded-3xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 bg-[#181b22] border-b border-white/[0.08]">
          <div className="flex items-start gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl panel-well flex items-center justify-center shrink-0 mt-0.5">
              <HeaderIcon className="w-5 h-5 text-[#d6b485]" />
            </span>
            <div className="min-w-0">
              <h2
                id="legal-modal-title"
                className="text-lg sm:text-xl font-bold text-[#f3f1ec] tracking-tight"
              >
                {language === "bn" ? doc.titleBn : doc.titleEn}
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                {language === "bn" ? doc.subtitleBn : doc.subtitleEn}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-key w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            aria-label="Close policy dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Section Switch Tabs */}
        <div className="px-4 sm:px-6 py-3 bg-[#13161c] border-b border-white/[0.06] overflow-x-auto clean-scroll">
          <div className="flex items-center gap-2 min-w-max">
            {TAB_ORDER.map((id) => {
              const meta = DOC_META[id];
              const active = id === activeDoc;
              const TabIcon = meta.Icon;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectDoc(id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    active ? "btn-key-crimson" : "btn-key"
                  }`}
                >
                  <TabIcon className={`w-3.5 h-3.5 ${active ? "text-[#1f160a]" : "text-[#d6b485]"}`} />
                  {language === "bn" ? meta.labelBn : meta.labelEn}
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto clean-scroll p-5 sm:p-7 flex flex-col gap-5">
          {activeDoc === "safety" && (
            <div className="panel-well rounded-2xl p-4 flex items-start gap-3 border border-[#c9a474]/25">
              <AlertTriangle className="w-5 h-5 text-[#d6b485] shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm text-[#e7d5b9] leading-relaxed">
                {language === "bn"
                  ? "জরুরি বার্তা: ব্যায়ামের সময় তীব্র ব্যথা, মাথা ঘোরা বা বুকে অস্বস্তি অনুভব করলে তাৎক্ষণিকভাবে ব্যায়াম থামিয়ে চিকিৎসকের শরণাপন্ন হন।"
                  : "Important: If you experience sharp pain, dizziness, or chest discomfort while exercising, stop immediately and seek medical advice."}
              </p>
            </div>
          )}

          {doc.sections.map((section, idx) => {
            const heading = language === "bn" ? section.headingBn : section.headingEn;
            const body = language === "bn" ? section.bodyBn : section.bodyEn;
            const bullets = language === "bn" ? section.bulletsBn : section.bulletsEn;
            return (
              <section key={idx} className="flex flex-col gap-2">
                <h3 className="text-sm sm:text-base font-semibold text-white">{heading}</h3>
                {body && <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{body}</p>}
                {bullets && bullets.length > 0 && (
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed pl-1">
                    {bullets.map((item, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2.5">
                        <span className="text-[#c9a474] mt-1 shrink-0">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}

          {activeDoc === "data" && (
            <div className="flex flex-col gap-4 mt-1">
              <div className="grid grid-cols-2 gap-3">
                <div className="panel-well rounded-2xl p-4">
                  <span className="text-xs text-slate-400 block">
                    {language === "bn" ? "সংরক্ষিত খাবার" : "Saved Meals"}
                  </span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-[#dfc092] mt-1 block">
                    {savedMealsCount}
                  </span>
                </div>
                <div className="panel-well rounded-2xl p-4">
                  <span className="text-xs text-slate-400 block">
                    {language === "bn" ? "ওয়ার্কআউট আইটেম" : "Workout Items"}
                  </span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-[#a7bfd8] mt-1 block">
                    {savedWorkoutsCount}
                  </span>
                </div>
              </div>

              {clearedDone ? (
                <div className="panel-well rounded-2xl p-4 text-xs sm:text-sm text-[#b9d4bd]">
                  {language === "bn"
                    ? "আপনার ডিভাইসে সংরক্ষিত সব খাবারের হিসাব, ওয়ার্কআউট লগ ও লক্ষ্য মুছে ফেলা হয়েছে।"
                    : "All locally saved meals, workout items, and custom goals have been cleared."}
                </div>
              ) : !confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="btn-key self-start px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 hover:text-[#e5cda6]"
                >
                  <Trash2 className="w-4 h-4 text-[#d6b485]" />
                  {language === "bn"
                    ? "সংরক্ষিত সব ডেটা মুছুন"
                    : "Clear all saved device data"}
                </button>
              ) : (
                <div className="panel-well rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 border border-[#c9a474]/30">
                  <p className="text-xs sm:text-sm text-slate-200">
                    {language === "bn"
                      ? "নিশ্চিত? সব লগ ও ক্যালরি হিসাব স্থায়ীভাবে মুছে যাবে।"
                      : "Are you sure? All saved logs and meal totals will be removed."}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="btn-key px-3.5 py-2 rounded-xl text-xs font-semibold"
                    >
                      {language === "bn" ? "বাতিল" : "Cancel"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClearDeviceData();
                        setConfirmReset(false);
                        setClearedDone(true);
                      }}
                      className="btn-key-crimson px-3.5 py-2 rounded-xl text-xs font-bold"
                    >
                      {language === "bn" ? "হ্যাঁ, মুছে ফেলুন" : "Yes, clear data"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="pt-4 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>
              {language === "bn" ? "সর্বশেষ হালনাগাদ: ২০২৬" : "Last updated: 2026"}
            </span>
            <span>
              {language === "bn"
                ? "© ২০২৬ MuscleAtlas। সর্বস্বত্ব সংরক্ষিত।"
                : "© 2026 MuscleAtlas. All rights reserved."}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
