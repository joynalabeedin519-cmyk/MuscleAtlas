import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Camera,
  ClipboardList,
  Dumbbell,
  Play,
  Scan,
  Search,
  ShieldCheck,
} from "lucide-react";
import { BrandLogo, EquipmentIcon } from "./components/EquipmentIcon";
import { MuscleIcon } from "./components/MuscleIcon";
import {
  ActiveTab,
  BodyGender,
  DailyGoals,
  EquipmentId,
  Exercise,
  Language,
  LoggedMeal,
  LoggedWorkoutItem,
  MapMode,
  NutritionAnalysis,
  TargetId,
} from "./types";
import {
  ALL_JOINT_IDS,
  ALL_STANDARD_IDS,
  EQUIPMENT_OPTIONS,
  getTargetInfo,
} from "./data/anatomy";
import { EXERCISES, filterExercises } from "./data/exercises";
import { BodyMap } from "./components/BodyMap";
import { ExerciseModal } from "./components/ExerciseModal";
import { FoodScanner } from "./components/FoodScanner";
import { WorkoutLog } from "./components/WorkoutLog";
import { LegalDocId, LegalSafetyModal } from "./components/LegalSafetyModal";

const STORAGE_KEYS = {
  language: "myoform_lang",
  meals: "myoform_meals_v1",
  goals: "myoform_goals_v1",
  workouts: "myoform_workouts_v1",
};

const LEGACY_STORAGE_KEYS: Record<string, string> = {
  myoform_lang: "muscleatlas_lang",
  myoform_meals_v1: "muscleatlas_meals_v1",
  myoform_goals_v1: "muscleatlas_goals_v1",
  myoform_workouts_v1: "muscleatlas_workouts_v1",
};

const DEFAULT_GOALS: DailyGoals = {
  calories: 2200,
  proteinG: 140,
  carbsG: 240,
  fatG: 70,
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    let raw = localStorage.getItem(key);
    if (!raw) {
      const legacyKey = LEGACY_STORAGE_KEYS[key];
      if (legacyKey) {
        raw = localStorage.getItem(legacyKey);
        if (raw) {
          localStorage.setItem(key, raw);
          localStorage.removeItem(legacyKey);
        }
      }
    }
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-browsing errors so the UI keeps working
  }
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() =>
    loadJson<Language>(STORAGE_KEYS.language, "bn")
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>("bodymap");

  const [gender, setGender] = useState<BodyGender>("male");
  const [mapMode, setMapMode] = useState<MapMode>("standard");
  const [equipment, setEquipment] = useState<EquipmentId>("all");
  const [selectedTargets, setSelectedTargets] = useState<TargetId[]>(["chest"]);
  const [searchQuery, setSearchQuery] = useState("");

  const toggleTarget = (id: TargetId) => {
    setSelectedTargets((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const clearTargets = () => setSelectedTargets([]);

  const [activeExercise, setActiveExercise] = useState<Exercise | null>(null);
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocId | null>(null);

  const [loggedMeals, setLoggedMeals] = useState<LoggedMeal[]>(() =>
    loadJson<LoggedMeal[]>(STORAGE_KEYS.meals, [])
  );
  const [dailyGoals, setDailyGoals] = useState<DailyGoals>(() =>
    loadJson<DailyGoals>(STORAGE_KEYS.goals, DEFAULT_GOALS)
  );
  const [workoutItems, setWorkoutItems] = useState<LoggedWorkoutItem[]>(() =>
    loadJson<LoggedWorkoutItem[]>(STORAGE_KEYS.workouts, [])
  );

  useEffect(() => {
    saveJson(STORAGE_KEYS.language, language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.meals, loggedMeals);
  }, [loggedMeals]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.goals, dailyGoals);
  }, [dailyGoals]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.workouts, workoutItems);
  }, [workoutItems]);

  const handleModeChange = (nextMode: MapMode) => {
    setMapMode(nextMode);
    if (nextMode === "standard") setSelectedTargets(["chest"]);
    else if (nextMode === "advanced") setSelectedTargets(["upper_abs", "lower_abs"]);
    else setSelectedTargets(["shoulder_joint"]);
  };

  const exerciseCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    const pool =
      equipment === "all" ? EXERCISES : EXERCISES.filter((e) => e.equipment === equipment);

    for (const ex of pool) {
      for (const s of ex.primaryStandard) counts[s] = (counts[s] || 0) + 1;
      for (const a of ex.primaryAdvanced) counts[a] = (counts[a] || 0) + 1;
      for (const j of ex.joints ?? []) counts[j] = (counts[j] || 0) + 1;
    }
    return counts;
  }, [equipment]);

  const filteredExercises = useMemo(() => {
    if (activeTab === "exercises") {
      return filterExercises({
        selectedTargets: [],
        mapMode,
        equipment,
        query: searchQuery,
      });
    }
    return filterExercises({
      selectedTargets,
      mapMode,
      equipment,
      query: "",
    });
  }, [activeTab, selectedTargets, mapMode, equipment, searchQuery]);

  const singleTargetInfo =
    selectedTargets.length === 1 ? getTargetInfo(selectedTargets[0]) : undefined;

  const muscleGroups: Array<{ labelBn: string; labelEn: string; ids: TargetId[] }> = [
    {
      labelBn: "বুক ও ঘাড়",
      labelEn: "Chest & Neck",
      ids: ["upper_chest", "mid_chest", "lower_chest", "serratus_anterior", "sternocleidomastoid"],
    },
    {
      labelBn: "পেট ও কোর",
      labelEn: "Abs & Core",
      ids: ["upper_abs", "mid_abs", "lower_abs", "transverse_abs", "obliques_adv"],
    },
    {
      labelBn: "কাঁধ",
      labelEn: "Shoulders",
      ids: ["anterior_delt", "lateral_delt", "posterior_delt", "supraspinatus", "infraspinatus", "teres_minor"],
    },
    {
      labelBn: "হাত",
      labelEn: "Arms",
      ids: [
        "biceps_long",
        "biceps_short",
        "brachialis",
        "triceps_long",
        "triceps_lateral",
        "triceps_medial",
        "anconeus",
        "brachioradialis",
        "wrist_flexors",
        "wrist_extensors",
      ],
    },
    {
      labelBn: "পিঠ",
      labelEn: "Back",
      ids: ["upper_traps", "mid_traps", "lower_traps", "rhomboids", "lats_adv", "teres_major", "erector_spinae"],
    },
    {
      labelBn: "পা ও নিতম্ব",
      labelEn: "Legs & Glutes",
      ids: [
        "glute_max",
        "glute_med",
        "abductors",
        "hip_flexors",
        "tfl",
        "rectus_femoris",
        "vastus_lateralis",
        "vastus_medialis",
        "adductors",
        "hamstrings_outer",
        "hamstrings_inner",
        "gastrocnemius",
        "soleus",
        "tibialis_anterior",
      ],
    },
  ];

  const handleLogMeal = (analysis: NutritionAnalysis, multiplier: number, thumbnail?: string) => {
    const entry: LoggedMeal = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      multiplier,
      thumbnail,
      analysis,
    };
    setLoggedMeals((prev) => [entry, ...prev]);
  };

  const handleAddToWorkout = (exercise: Exercise) => {
    if (workoutItems.some((item) => item.exerciseId === exercise.id)) return;
    const defaultRepsNum = parseInt(exercise.defaultReps, 10) || 10;
    const newItem: LoggedWorkoutItem = {
      id: `${Date.now()}-${exercise.id}`,
      exerciseId: exercise.id,
      nameEn: exercise.nameEn,
      nameBn: exercise.nameBn,
      sets: [
        { reps: defaultRepsNum, weightKg: 0, completed: false },
        { reps: defaultRepsNum, weightKg: 0, completed: false },
        { reps: defaultRepsNum, weightKg: 0, completed: false },
      ],
      addedAt: new Date().toISOString(),
    };
    setWorkoutItems((prev) => [...prev, newItem]);
  };

  const handleClearDeviceData = () => {
    setLoggedMeals([]);
    setWorkoutItems([]);
    setDailyGoals(DEFAULT_GOALS);
    try {
      localStorage.removeItem(STORAGE_KEYS.meals);
      localStorage.removeItem(STORAGE_KEYS.workouts);
      localStorage.removeItem(STORAGE_KEYS.goals);
    } catch {
      // Ignore storage access errors
    }
  };

  const navItems: Array<{
    id: ActiveTab;
    labelBn: string;
    labelEn: string;
    shortBn: string;
    shortEn: string;
    Icon: React.FC<{ className?: string }>;
  }> = [
    { id: "bodymap", labelBn: "বডি ম্যাপ", labelEn: "Body Map", shortBn: "বডি ম্যাপ", shortEn: "Body", Icon: Activity },
    { id: "joints", labelBn: "জয়েন্ট", labelEn: "Joints", shortBn: "জয়েন্ট", shortEn: "Joints", Icon: Scan },
    { id: "exercises", labelBn: "ব্যায়াম", labelEn: "Exercises", shortBn: "ব্যায়াম", shortEn: "Moves", Icon: Dumbbell },
    { id: "scanner", labelBn: "ফুড স্ক্যানার", labelEn: "Food Scanner", shortBn: "স্ক্যানার", shortEn: "Scan", Icon: Camera },
    { id: "workout", labelBn: "ওয়ার্কআউট", labelEn: "Workout", shortBn: "লগ", shortEn: "Log", Icon: ClipboardList },
  ];

  const handleNavClick = (id: ActiveTab) => {
    setActiveTab(id);
    if (id === "joints") {
      setMapMode("joints");
      setSelectedTargets(["shoulder_joint"]);
    } else if (id === "bodymap" && mapMode === "joints") {
      setMapMode("standard");
      setSelectedTargets(["chest"]);
    }
  };

  const difficultyLabel = (d: Exercise["difficulty"]) =>
    language === "bn"
      ? d === "beginner"
        ? "বিগিনার"
        : d === "intermediate"
          ? "ইন্টারমিডিয়েট"
          : "অ্যাডভান্সড"
      : d.charAt(0).toUpperCase() + d.slice(1);

  return (
    <div className="min-h-screen flex flex-col text-[#F8FAFC]">
      {/* Smooth Satin Console Top Bar */}
      <header className="sticky top-0 z-30 bg-[#13161c]/95 border-b border-white/[0.07] shadow-[0_6px_22px_rgba(0,0,0,0.48)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => handleNavClick("bodymap")}
            className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-[#f3f1ec] whitespace-nowrap shrink-0 font-display cursor-pointer"
          >
            <span className="p-0.5 rounded-xl">
              <BrandLogo className="w-8 h-8 shrink-0" />
            </span>
            <span>MyoForm</span>
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-2 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              const NavIcon = item.Icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`px-3.5 py-1.5 rounded-xl inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    active ? "btn-key-crimson font-bold" : "btn-key"
                  }`}
                >
                  <NavIcon className={`w-4 h-4 ${active ? "text-[#1f160a]" : "text-slate-400"}`} />
                  {language === "bn" ? item.labelBn : item.labelEn}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setLanguage((l) => (l === "bn" ? "en" : "bn"))}
              className="btn-key px-3.5 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0"
            >
              {language === "bn" ? "English" : "বাংলা"}
            </button>
          </div>
        </div>
      </header>

      {/* Main Airy Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-8 py-6 sm:py-10">
        {(activeTab === "bodymap" || activeTab === "joints") && (
          <div className="flex flex-col gap-6 sm:gap-8">
            {/* Calm Minimal Top Row: Mode Toggles + Equipment Strip */}
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight text-balance">
                  {mapMode === "joints"
                    ? language === "bn"
                      ? "জয়েন্ট মোবিলিটি"
                      : "Joints & Mobility"
                    : language === "bn"
                      ? "পেশি নির্বাচন করুন"
                      : "Select a Muscle"}
                </h1>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Male / Female Tactile Switch Bay */}
                  <div className="key-bay inline-flex items-center gap-1 p-1.5 rounded-2xl">
                    <button
                      type="button"
                      onClick={() => setGender("male")}
                      className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 ${
                        gender === "male" ? "btn-key-white" : "text-slate-400 hover:text-white px-3.5"
                      }`}
                    >
                      {language === "bn" ? "পুরুষ" : "Male"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setGender("female")}
                      className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 ${
                        gender === "female" ? "btn-key-white" : "text-slate-400 hover:text-white px-3.5"
                      }`}
                    >
                      {language === "bn" ? "মহিলা" : "Female"}
                    </button>
                  </div>

                  {/* Standard / Advanced / Joints Tactile Bay */}
                  <div className="key-bay inline-flex items-center gap-1 p-1.5 rounded-2xl">
                    {(
                      [
                        ["standard", language === "bn" ? "স্ট্যান্ডার্ড" : "Standard"],
                        ["advanced", language === "bn" ? "অ্যাডভান্সড" : "Advanced"],
                        ["joints", language === "bn" ? "জয়েন্ট" : "Joints"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handleModeChange(id)}
                        className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 ${
                          mapMode === id
                            ? id === "joints"
                              ? "btn-key-joint"
                              : "btn-key-crimson"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Backlit Tactile Equipment Push-Buttons */}
              <div className="flex items-center gap-2.5 overflow-x-auto clean-scroll py-1.5 px-0.5">
                {EQUIPMENT_OPTIONS.map((eq) => {
                  const active = equipment === eq.id;
                  return (
                    <button
                      key={eq.id}
                      type="button"
                      onClick={() => setEquipment(eq.id)}
                      className={`px-3.5 py-2 text-xs font-semibold rounded-xl inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${
                        active ? "btn-key-white" : "btn-key"
                      }`}
                    >
                      <EquipmentIcon
                        equipment={eq.id}
                        className={`w-5 h-5 shrink-0 ${active ? "text-[#8c693a]" : "text-[#d6b485]"}`}
                      />
                      <span>{language === "bn" ? eq.labelBn : eq.labelEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Spacious 2-Column Main Stage */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7">
                <BodyMap
                  gender={gender}
                  mode={mapMode}
                  language={language}
                  selectedTargets={selectedTargets}
                  onToggleTarget={toggleTarget}
                  onClearTargets={clearTargets}
                  exerciseCounts={exerciseCounts}
                />
              </div>

              {/* Machined Console Exercise List */}
              <div className="lg:col-span-5 panel-chassis flex flex-col max-h-[640px] rounded-3xl overflow-hidden">
                <div className="px-5 py-4 border-b border-white/[0.07]">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="text-lg font-semibold text-white">
                      {singleTargetInfo
                        ? language === "bn"
                          ? singleTargetInfo.nameBn
                          : singleTargetInfo.nameEn
                        : selectedTargets.length > 1
                          ? language === "bn"
                            ? `${selectedTargets.length}টি পেশি নির্বাচিত`
                            : `${selectedTargets.length} targets selected`
                          : language === "bn"
                            ? "সব ব্যায়াম"
                            : "All Exercises"}
                    </h2>
                    <span className="text-xs font-mono tabular-nums text-[#d6b485] font-semibold">
                      {filteredExercises.length}
                    </span>
                  </div>
                  {singleTargetInfo && (
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {language === "bn"
                        ? singleTargetInfo.descriptionBn
                        : singleTargetInfo.descriptionEn}
                    </p>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto clean-scroll p-3 flex flex-col gap-2.5">
                  {filteredExercises.length === 0 ? (
                    <div className="p-10 text-center flex flex-col items-center gap-3">
                      <p className="text-sm text-slate-400">
                        {language === "bn"
                          ? "কোনো ব্যায়াম পাওয়া যায়নি।"
                          : "No exercises match this filter."}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setEquipment("all");
                          setSearchQuery("");
                        }}
                        className="btn-key-crimson text-xs font-semibold px-4 py-2 rounded-xl"
                      >
                        {language === "bn" ? "সব সরঞ্জাম দেখান" : "Show all equipment"}
                      </button>
                    </div>
                  ) : (
                    filteredExercises.map((ex) => (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => setActiveExercise(ex)}
                        className="row-key w-full px-4 py-3.5 rounded-2xl flex items-center justify-between gap-3 text-left group"
                      >
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-white group-hover:text-[#e5cda6] transition-colors truncate">
                            {language === "bn" ? ex.nameBn : ex.nameEn}
                          </h3>
                          <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 capitalize">
                              <EquipmentIcon equipment={ex.equipment} className="w-3.5 h-3.5 text-[#c9a474]" />
                              {ex.equipment}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums text-slate-500">
                              {ex.defaultSets} × {ex.defaultReps}
                            </span>
                          </p>
                        </div>
                        <span className="w-8 h-8 rounded-xl bg-[#12151b] border border-white/[0.08] flex items-center justify-center text-[#d6b485] group-hover:bg-[#c9a474] group-hover:text-[#1f160a] transition-all shrink-0">
                          <Play className="w-3.5 h-3.5 ml-0.5" />
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Backlit Hardware Keycap Grid: Muscles & Joints */}
            <div className="pt-6 border-t border-white/[0.08] flex flex-col gap-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-white">
                  {language === "bn" ? "পেশি ও জয়েন্ট" : "Muscles & Joints"}
                </h2>
                {selectedTargets.length > 0 && (
                  <button
                    type="button"
                    onClick={clearTargets}
                    className="btn-key-crimson text-xs font-semibold px-3.5 py-1.5 rounded-xl"
                  >
                    {language === "bn"
                      ? `মুছুন (${selectedTargets.length})`
                      : `Clear (${selectedTargets.length})`}
                  </button>
                )}
              </div>

              {/* Main Standard Muscle Push-Button Keys */}
              <div className="flex flex-col gap-3">
                <h3 className="text-xs font-semibold text-slate-400">
                  {language === "bn" ? "প্রধান পেশি" : "Main Muscles"}
                </h3>
                <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-7 gap-2.5">
                  {ALL_STANDARD_IDS.map((id) => {
                    const info = getTargetInfo(id);
                    if (!info) return null;
                    const active = selectedTargets.includes(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => toggleTarget(id)}
                        className={`${
                          active ? "btn-key-crimson" : "btn-key"
                        } p-2.5 rounded-2xl flex flex-col items-center justify-center gap-1.5 text-center`}
                      >
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            active
                              ? "bg-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
                              : "panel-well"
                          }`}
                        >
                          <MuscleIcon id={id} active={active} className="w-8 h-8" />
                        </span>
                        <span className="text-[11px] sm:text-xs font-semibold leading-tight">
                          {language === "bn" ? info.nameBn : info.nameEn}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Detailed Muscle Pads in Machined Chassis Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {muscleGroups.map((group) => (
                  <div
                    key={group.labelEn}
                    className="panel-chassis rounded-3xl p-3.5 sm:p-5 flex flex-col gap-3.5"
                  >
                    <h3 className="text-xs font-semibold text-slate-200 tracking-wide">
                      {language === "bn" ? group.labelBn : group.labelEn}
                    </h3>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                      {group.ids.map((id) => {
                        const info = getTargetInfo(id);
                        if (!info) return null;
                        const active = selectedTargets.includes(id);
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => {
                              if (mapMode === "joints") setMapMode("advanced");
                              toggleTarget(id);
                            }}
                            className={`${
                              active ? "btn-key-crimson" : "btn-key"
                            } p-2 rounded-2xl flex flex-col items-center justify-start gap-1.5 text-center`}
                          >
                            <span
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                active
                                  ? "bg-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
                                  : "panel-well"
                              }`}
                            >
                              <MuscleIcon id={id} active={active} className="w-7 h-7" />
                            </span>
                            <span className="text-[11px] font-medium leading-tight">
                              {language === "bn" ? info.nameBn : info.nameEn}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* All Joints Backlit Sky Keycaps */}
              <div className="flex flex-col gap-3">
                <h3 className="text-xs font-semibold text-slate-400">
                  {language === "bn" ? "জয়েন্ট" : "Joints"}
                </h3>
                <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5">
                  {ALL_JOINT_IDS.map((id) => {
                    const info = getTargetInfo(id);
                    if (!info) return null;
                    const active = selectedTargets.includes(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setMapMode("joints");
                          toggleTarget(id);
                        }}
                        className={`${
                          active ? "btn-key-joint" : "btn-key"
                        } p-2.5 rounded-2xl flex flex-col items-center justify-center gap-1.5 text-center`}
                      >
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            active
                              ? "bg-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
                              : "panel-well"
                          }`}
                        >
                          <MuscleIcon id={id} active={active} className="w-8 h-8" />
                        </span>
                        <span className="text-[11px] font-semibold leading-tight">
                          {language === "bn" ? info.nameBn : info.nameEn}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Full Exercise Library */}
        {activeTab === "exercises" && (
          <div className="flex flex-col gap-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                  {language === "bn" ? "ব্যায়াম লাইব্রেরি" : "Exercise Library"}
                </h1>
                <p className="text-sm text-slate-400 mt-1">
                  {filteredExercises.length}{" "}
                  {language === "bn" ? "টি ৩ডি টিউটোরিয়াল" : "interactive 3D tutorials"}
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={language === "bn" ? "ব্যায়াম খুঁজুন..." : "Search exercises..."}
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm panel-well text-white placeholder:text-slate-500 rounded-xl focus:outline-none focus:border-[#c9a474]/60"
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5 overflow-x-auto clean-scroll py-1.5 px-0.5">
              {EQUIPMENT_OPTIONS.map((eq) => {
                const active = equipment === eq.id;
                return (
                  <button
                    key={eq.id}
                    type="button"
                    onClick={() => setEquipment(eq.id)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-xl inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${
                      active ? "btn-key-white" : "btn-key"
                    }`}
                  >
                    <EquipmentIcon
                      equipment={eq.id}
                      className={`w-5 h-5 shrink-0 ${active ? "text-[#8c693a]" : "text-[#d6b485]"}`}
                    />
                    <span>{language === "bn" ? eq.labelBn : eq.labelEn}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredExercises.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => setActiveExercise(ex)}
                  className="row-key rounded-3xl p-5 text-left flex flex-col gap-3 group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-white group-hover:text-[#e5cda6] transition-colors">
                        {language === "bn" ? ex.nameBn : ex.nameEn}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {language === "bn" ? ex.nameEn : ex.nameBn}
                      </p>
                    </div>
                    <span className="w-9 h-9 rounded-xl bg-[#12151b] border border-white/[0.08] flex items-center justify-center text-[#d6b485] group-hover:bg-[#c9a474] group-hover:text-[#1f160a] transition-all shrink-0">
                      <Play className="w-3.5 h-3.5 ml-0.5" />
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-auto pt-3 border-t border-white/[0.06] flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 capitalize">
                      <EquipmentIcon equipment={ex.equipment} className="w-4 h-4 text-[#c9a474]" />
                      {ex.equipment}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-500">{difficultyLabel(ex.difficulty)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-slate-500">
                      {ex.defaultSets} × {ex.defaultReps}
                    </span>
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === "scanner" && (
          <FoodScanner
            language={language}
            loggedMeals={loggedMeals}
            dailyGoals={dailyGoals}
            onLogMeal={handleLogMeal}
            onDeleteMeal={(id) => setLoggedMeals((prev) => prev.filter((m) => m.id !== id))}
            onUpdateGoals={setDailyGoals}
          />
        )}

        {activeTab === "workout" && (
          <WorkoutLog
            language={language}
            items={workoutItems}
            onUpdateItem={(id, updated) =>
              setWorkoutItems((prev) => prev.map((it) => (it.id === id ? updated : it)))
            }
            onRemoveItem={(id) => setWorkoutItems((prev) => prev.filter((it) => it.id !== id))}
            onClearAll={() => setWorkoutItems([])}
            onOpenExercise={setActiveExercise}
            onGoToBodyMap={() => handleNavClick("bodymap")}
          />
        )}
      </main>

      <footer className="border-t border-white/[0.08] mt-12 bg-[#0d1015]/80 pb-24 md:pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 flex flex-col gap-5">
          {/* Calm Health, Safety & Awareness Strip */}
          <div className="panel-well rounded-2xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs text-slate-400 leading-relaxed max-w-4xl">
              <ShieldCheck className="w-4 h-4 text-[#c9a474] shrink-0 mt-0.5" />
              <p>
                {language === "bn"
                  ? "সচেতনতা ও নিরাপত্তা: MyoForm শুধুমাত্র শিক্ষামূলক ও সাধারণ ফিটনেস রেফারেন্সের জন্য তৈরি—এটি চিকিৎসক, ফিজিওথেরাপিস্ট বা সার্টিফায়েড ট্রেনারের বিকল্প নয়। ব্যায়াম শুরুর আগে ওয়ার্ম-আপ করুন, তীব্র ব্যথা বা অস্বস্তিতে সাথে সাথে থামুন এবং ফুড স্ক্যানারের ক্যালরি হিসাব আনুমানিক হিসেবে ব্যবহার করুন (অ্যালার্জির জন্য সবসময় আসল প্যাকেট লেবেল দেখুন)।"
                  : "Health & Safety Notice: MyoForm is for educational fitness reference only and does not replace a physician, physiotherapist, or certified trainer. Warm up before lifting, stop immediately if you feel sharp pain or dizziness, and treat scanned nutrition values as estimates (always check physical labels for allergens)."}
              </p>
            </div>
          </div>

          {/* Policy & Safety Links */}
          <nav
            aria-label={language === "bn" ? "প্রাইভেসি ও নিরাপত্তা লিংক" : "Privacy and safety links"}
            className="flex flex-wrap items-center justify-center sm:justify-start gap-2"
          >
            {(
              [
                ["privacy", language === "bn" ? "প্রাইভেসি পলিসি" : "Privacy Policy"],
                ["safety", language === "bn" ? "সেফটি ও সতর্কতা" : "Safety Disclaimer"],
                ["nutrition", language === "bn" ? "ফুড স্ক্যানার সতর্কতা" : "Nutrition Notice"],
                ["terms", language === "bn" ? "ব্যবহারের শর্তাবলি" : "Terms of Use"],
                ["data", language === "bn" ? "ডেটা নিয়ন্ত্রণ" : "Data & Storage"],
              ] as const
            ).map(([docId, label]) => (
              <button
                key={docId}
                type="button"
                onClick={() => setActiveLegalDoc(docId)}
                className="btn-key px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-medium text-slate-300 hover:text-[#e5cda6] whitespace-nowrap"
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Brand & Copyright Row */}
          <div className="pt-4 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-2 font-medium text-slate-400">
              <BrandLogo className="w-5 h-5" />
              MyoForm
            </span>
            <p className="text-center sm:text-right text-slate-400">
              {language === "bn"
                ? `© ২০২৬ MyoForm। সর্বস্বত্ব সংরক্ষিত।`
                : `© 2026 MyoForm. All rights reserved.`}
            </p>
          </div>
        </div>
      </footer>

      {/* Fixed Smooth Tactile Bottom Bar (Mobile) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#13161c]/98 border-t border-white/[0.08] shadow-[0_-10px_26px_rgba(0,0,0,0.68)] px-2 pt-2 pb-[max(0.6rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 gap-1.5 max-w-md mx-auto">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            const NavIcon = item.Icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2 rounded-2xl ${
                  active ? "btn-key-crimson" : "btn-key"
                }`}
              >
                <NavIcon className={`w-4 h-4 ${active ? "text-[#1f160a]" : "text-slate-400"}`} />
                <span className="text-[10px] leading-none font-bold whitespace-nowrap">
                  {language === "bn" ? item.shortBn : item.shortEn}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <ExerciseModal
        exercise={activeExercise}
        language={language}
        isSaved={Boolean(
          activeExercise && workoutItems.some((i) => i.exerciseId === activeExercise.id)
        )}
        onClose={() => setActiveExercise(null)}
        onAddToWorkout={handleAddToWorkout}
      />

      <LegalSafetyModal
        activeDoc={activeLegalDoc}
        language={language}
        savedMealsCount={loggedMeals.length}
        savedWorkoutsCount={workoutItems.length}
        onSelectDoc={setActiveLegalDoc}
        onClose={() => setActiveLegalDoc(null)}
        onClearDeviceData={handleClearDeviceData}
      />
    </div>
  );
}
