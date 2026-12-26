import React, { useEffect } from "react";
import { AlertCircle, Check, Plus, Wind, X } from "lucide-react";
import { Exercise, Language } from "../types";
import { ExerciseAnimator } from "./ExerciseAnimator";
import { EquipmentIcon } from "./EquipmentIcon";

interface ExerciseModalProps {
  exercise: Exercise | null;
  language: Language;
  isSaved: boolean;
  onClose: () => void;
  onAddToWorkout: (exercise: Exercise) => void;
}

export const ExerciseModal: React.FC<ExerciseModalProps> = ({
  exercise,
  language,
  isSaved,
  onClose,
  onAddToWorkout,
}) => {
  useEffect(() => {
    if (!exercise) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [exercise, onClose]);

  if (!exercise) return null;

  const steps = language === "bn" ? exercise.stepsBn : exercise.stepsEn;
  const mistakes = language === "bn" ? exercise.mistakesBn : exercise.mistakesEn;
  const breathing = language === "bn" ? exercise.breathingBn : exercise.breathingEn;

  const difficultyLabel =
    language === "bn"
      ? exercise.difficulty === "beginner"
        ? "বিগিনার"
        : exercise.difficulty === "intermediate"
          ? "ইন্টারমিডিয়েট"
          : "অ্যাডভান্সড"
      : exercise.difficulty.charAt(0).toUpperCase() + exercise.difficulty.slice(1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/84"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-modal-title"
    >
      <div
        className="w-full max-w-5xl max-h-[92vh] overflow-y-auto clean-scroll panel-chassis rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Smooth Satin Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 px-6 py-5 bg-[#181b22]/95 border-b border-white/[0.07] shadow-[0_6px_18px_-10px_rgba(0,0,0,0.65)]">
          <div className="min-w-0">
            <h2
              id="exercise-modal-title"
              className="text-xl sm:text-2xl font-bold text-[#f3f1ec] tracking-tight"
            >
              {language === "bn" ? exercise.nameBn : exercise.nameEn}
            </h2>
            <p className="text-xs text-slate-400 mt-1.5 flex flex-wrap items-center gap-2">
              <span>{language === "bn" ? exercise.nameEn : exercise.nameBn}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="inline-flex items-center gap-1.5 capitalize text-slate-100 font-semibold panel-well px-2.5 py-0.5 rounded-lg">
                <EquipmentIcon equipment={exercise.equipment} className="w-4 h-4 text-[#d6b485]" />
                {exercise.equipment}
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-slate-300 font-medium">{difficultyLabel}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-key w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            aria-label="Close tutorial"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clean Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8">
          <div className="lg:col-span-7 flex flex-col gap-5">
            <ExerciseAnimator exercise={exercise} language={language} />

            {/* Recessed backlit metric wells */}
            <div className="grid grid-cols-4 gap-2.5 sm:gap-3 text-sm">
              <div className="panel-well rounded-xl px-3 py-2.5 text-center">
                <span className="text-[11px] uppercase tracking-wider text-slate-500 block">
                  {language === "bn" ? "সেট" : "Sets"}
                </span>
                <span className="font-mono tabular-nums text-white font-semibold text-base mt-0.5 block">
                  {exercise.defaultSets}
                </span>
              </div>
              <div className="panel-well rounded-xl px-3 py-2.5 text-center">
                <span className="text-[11px] uppercase tracking-wider text-slate-500 block">
                  {language === "bn" ? "রেপস" : "Reps"}
                </span>
                <span className="font-mono tabular-nums text-white font-semibold text-base mt-0.5 block">
                  {exercise.defaultReps}
                </span>
              </div>
              <div className="panel-well rounded-xl px-3 py-2.5 text-center">
                <span className="text-[11px] uppercase tracking-wider text-slate-500 block">
                  {language === "bn" ? "বিশ্রাম" : "Rest"}
                </span>
                <span className="font-mono tabular-nums text-[#dfc092] font-semibold text-base mt-0.5 block">
                  {exercise.restSeconds}s
                </span>
              </div>
              <div className="panel-well rounded-xl px-3 py-2.5 text-center">
                <span className="text-[11px] uppercase tracking-wider text-slate-500 block">
                  {language === "bn" ? "টেম্পো" : "Tempo"}
                </span>
                <span className="font-mono tabular-nums text-[#a7bfd8] font-semibold text-base mt-0.5 block">
                  {exercise.tempo}
                </span>
              </div>
            </div>

            <div className="panel-well rounded-xl px-4 py-3 flex items-start gap-2.5 text-sm text-slate-300">
              <Wind className="w-4 h-4 text-[#c9a474] mt-0.5 shrink-0" />
              <p>
                <span className="text-white font-semibold mr-1.5">
                  {language === "bn" ? "শ্বাস-প্রশ্বাস:" : "Breathing:"}
                </span>
                {breathing}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <div>
              <h3 className="text-sm font-bold text-white mb-3.5 tracking-tight">
                {language === "bn" ? "সঠিক নিয়ম" : "Form steps"}
              </h3>
              <ol className="space-y-3">
                {steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-300 leading-relaxed">
                    <span className="w-6 h-6 rounded-lg bg-gradient-to-b from-[#dcc095] to-[#b58e5a] border border-[#ebd4af]/50 text-[#1f160a] font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 shadow-[inset_0_1px_0_rgba(255,250,240,0.4)]">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="pt-5 border-t border-white/[0.08]">
              <h3 className="text-sm font-bold text-white mb-2.5 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-[#c9a474]" />
                {language === "bn" ? "ভুলগুলো এড়িয়ে চলুন" : "Avoid these mistakes"}
              </h3>
              <ul className="space-y-1.5 text-sm text-slate-400">
                {mistakes.map((m, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#c9a474] mt-1">•</span>
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-white/[0.08]">
              <p className="text-xs text-slate-500">
                {language === "bn" ? "সহকারী পেশি: " : "Secondary: "}
                <span className="text-slate-300">{(exercise.secondaryMuscles ?? []).join(" · ")}</span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => onAddToWorkout(exercise)}
              className={`mt-auto w-full py-3.5 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 whitespace-nowrap ${
                isSaved ? "btn-key-emerald" : "btn-key-white"
              }`}
            >
              {isSaved ? (
                <>
                  <Check className="w-4 h-4" />
                  {language === "bn" ? "লগে যুক্ত হয়েছে" : "Added to Workout"}
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  {language === "bn" ? "ওয়ার্কআউটে যোগ করুন" : "Add to Workout"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
