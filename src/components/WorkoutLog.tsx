import React, { useEffect, useState } from "react";
import { Check, Play, Plus, Timer, Trash2 } from "lucide-react";
import { Exercise, Language, LoggedWorkoutItem } from "../types";
import { EXERCISES } from "../data/exercises";

interface WorkoutLogProps {
  language: Language;
  items: LoggedWorkoutItem[];
  onUpdateItem: (id: string, updated: LoggedWorkoutItem) => void;
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
  onOpenExercise: (exercise: Exercise) => void;
  onGoToBodyMap: () => void;
}

export const WorkoutLog: React.FC<WorkoutLogProps> = ({
  language,
  items,
  onUpdateItem,
  onRemoveItem,
  onClearAll,
  onOpenExercise,
  onGoToBodyMap,
}) => {
  const [restSecondsLeft, setRestSecondsLeft] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setRestSecondsLeft((s) => {
        if (s <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const startRest = (seconds: number) => {
    setRestSecondsLeft(seconds);
    setTimerRunning(true);
  };

  const completedSets = items.reduce(
    (sum, item) => sum + item.sets.filter((s) => s.completed).length,
    0
  );
  const totalSets = items.reduce((sum, item) => sum + item.sets.length, 0);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${String(secs).padStart(2, "0")}`;
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {language === "bn" ? "আজকের ওয়ার্কআউট" : "Workout Log"}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {language === "bn"
              ? `সম্পন্ন সেট: ${completedSets}/${totalSets}`
              : `Completed sets: ${completedSets}/${totalSets}`}
          </p>
        </div>

        {/* Machined Rest Timer Console */}
        <div className="panel-chassis rounded-2xl flex flex-wrap items-center gap-2 px-3.5 py-2.5">
          <div className="panel-well rounded-xl px-3 py-1.5 flex items-center gap-2">
            <Timer className="w-4 h-4 text-[#d6b485]" />
            <span className="text-sm font-mono tabular-nums font-bold text-white min-w-[44px]">
              {formatTime(restSecondsLeft)}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {[45, 60, 90, 120].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => startRest(sec)}
                className="btn-key px-2.5 py-1.5 text-xs font-mono tabular-nums font-semibold rounded-xl"
              >
                {sec}s
              </button>
            ))}
          </div>
          {timerRunning && (
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setRestSecondsLeft(0);
              }}
              className="btn-key-crimson px-3 py-1.5 text-xs font-bold rounded-xl"
            >
              {language === "bn" ? "বন্ধ" : "Stop"}
            </button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="panel-chassis rounded-3xl p-14 sm:p-16 text-center flex flex-col items-center gap-3">
          <p className="text-lg font-bold text-white">
            {language === "bn"
              ? "কোনো ব্যায়াম যুক্ত করা হয়নি"
              : "Your workout log is empty"}
          </p>
          <p className="text-sm text-slate-400 max-w-sm">
            {language === "bn"
              ? "বডি ম্যাপ থেকে পছন্দের ব্যায়াম খুলে ওয়ার্কআউটে যোগ করুন।"
              : "Open any exercise tutorial from the Body Map to add it here."}
          </p>
          <button
            type="button"
            onClick={onGoToBodyMap}
            className="btn-key-white mt-2 px-6 py-3 rounded-xl text-sm font-bold"
          >
            {language === "bn" ? "বডি ম্যাপে যান" : "Open Body Map"}
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {items.map((item) => {
            const fullEx = EXERCISES.find((e) => e.id === item.exerciseId);
            return (
              <div
                key={item.id}
                className="panel-chassis rounded-3xl p-5 sm:p-6 flex flex-col gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <button
                      type="button"
                      onClick={() => fullEx && onOpenExercise(fullEx)}
                      className="text-base font-bold text-white hover:text-[#e5cda6] text-left flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>{language === "bn" ? item.nameBn : item.nameEn}</span>
                      {fullEx && (
                        <span className="w-6 h-6 rounded-lg bg-gradient-to-b from-[#dcc095] to-[#b58e5a] border border-[#ebd4af]/50 flex items-center justify-center shrink-0">
                          <Play className="w-3 h-3 text-[#1f160a] fill-[#1f160a] ml-0.5" />
                        </span>
                      )}
                    </button>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {language === "bn" ? item.nameEn : item.nameBn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    className="btn-key w-9 h-9 rounded-xl flex items-center justify-center hover:text-[#e5cda6] shrink-0"
                    aria-label="Remove exercise"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-xs text-slate-500 border-b border-white/[0.07] text-left">
                        <th className="py-2 pr-3 font-medium">
                          {language === "bn" ? "সেট" : "Set"}
                        </th>
                        <th className="py-2 px-2 font-medium">
                          {language === "bn" ? "ওজন (kg)" : "Weight (kg)"}
                        </th>
                        <th className="py-2 px-2 font-medium">
                          {language === "bn" ? "রেপস" : "Reps"}
                        </th>
                        <th className="py-2 pl-2 text-right font-medium">
                          {language === "bn" ? "সম্পন্ন" : "Done"}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {item.sets.map((s, idx) => (
                        <tr key={idx} className="border-b border-white/[0.04] last:border-b-0">
                          <td className="py-2.5 pr-3 font-mono tabular-nums text-slate-400">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-2">
                            <input
                              type="number"
                              min={0}
                              step={2.5}
                              value={s.weightKg}
                              onChange={(e) => {
                                const sets = [...item.sets];
                                const val = Number(e.target.value);
                                sets[idx] = {
                                  ...s,
                                  weightKg: Number.isFinite(val) ? Math.max(0, val) : 0,
                                };
                                onUpdateItem(item.id, { ...item, sets });
                              }}
                              className="panel-well w-20 px-2.5 py-1.5 text-sm font-mono tabular-nums text-white rounded-xl focus:outline-none focus:border-[#c9a474]/60"
                            />
                          </td>
                          <td className="py-2.5 px-2">
                            <input
                              type="number"
                              min={1}
                              value={s.reps}
                              onChange={(e) => {
                                const sets = [...item.sets];
                                const val = Number(e.target.value);
                                sets[idx] = {
                                  ...s,
                                  reps: Number.isFinite(val) ? Math.max(1, Math.round(val)) : 1,
                                };
                                onUpdateItem(item.id, { ...item, sets });
                              }}
                              className="panel-well w-16 px-2.5 py-1.5 text-sm font-mono tabular-nums text-white rounded-xl focus:outline-none focus:border-[#c9a474]/60"
                            />
                          </td>
                          <td className="py-2.5 pl-2 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                const sets = [...item.sets];
                                sets[idx] = { ...s, completed: !s.completed };
                                onUpdateItem(item.id, { ...item, sets });
                                if (!s.completed && fullEx) {
                                  startRest(fullEx.restSeconds || 60);
                                }
                              }}
                              className={`inline-flex items-center justify-center w-9 h-9 rounded-xl ${
                                s.completed ? "btn-key-emerald" : "btn-key"
                              }`}
                              aria-label="Toggle set completed"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const last = item.sets[item.sets.length - 1] ?? {
                      reps: 10,
                      weightKg: 0,
                      completed: false,
                    };
                    onUpdateItem(item.id, {
                      ...item,
                      sets: [...item.sets, { ...last, completed: false }],
                    });
                  }}
                  className="btn-key self-start inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5 text-[#d6b485]" />
                  {language === "bn" ? "নতুন সেট" : "Add set"}
                </button>
              </div>
            );
          })}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClearAll}
              className="btn-key px-4 py-2 rounded-xl text-xs font-semibold hover:text-[#e5cda6]"
            >
              {language === "bn" ? "সব মুছে ফেলুন" : "Clear log"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
