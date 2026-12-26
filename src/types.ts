export type Language = "bn" | "en";

export type BodyGender = "male" | "female";

export type MapMode = "standard" | "advanced" | "joints";

export type ActiveTab = "bodymap" | "joints" | "exercises" | "scanner" | "workout";

export type EquipmentId =
  | "all"
  | "bodyweight"
  | "dumbbell"
  | "barbell"
  | "cable"
  | "kettlebell"
  | "machine"
  | "band";

export type Difficulty = "beginner" | "intermediate" | "advanced";

export type StandardMuscleId =
  | "chest"
  | "shoulders"
  | "biceps"
  | "forearms"
  | "abs"
  | "obliques"
  | "quads"
  | "calves"
  | "traps"
  | "lats"
  | "lower_back"
  | "glutes"
  | "hamstrings"
  | "triceps";

export type AdvancedMuscleId =
  | "sternocleidomastoid"
  | "upper_chest"
  | "mid_chest"
  | "lower_chest"
  | "serratus_anterior"
  | "anterior_delt"
  | "lateral_delt"
  | "posterior_delt"
  | "supraspinatus"
  | "teres_minor"
  | "biceps_long"
  | "biceps_short"
  | "brachialis"
  | "brachioradialis"
  | "wrist_flexors"
  | "wrist_extensors"
  | "upper_abs"
  | "mid_abs"
  | "lower_abs"
  | "transverse_abs"
  | "obliques_adv"
  | "hip_flexors"
  | "tfl"
  | "abductors"
  | "rectus_femoris"
  | "vastus_lateralis"
  | "vastus_medialis"
  | "adductors"
  | "tibialis_anterior"
  | "gastrocnemius"
  | "soleus"
  | "upper_traps"
  | "mid_traps"
  | "lower_traps"
  | "rhomboids"
  | "lats_adv"
  | "teres_major"
  | "infraspinatus"
  | "erector_spinae"
  | "glute_max"
  | "glute_med"
  | "hamstrings_outer"
  | "hamstrings_inner"
  | "triceps_long"
  | "triceps_lateral"
  | "triceps_medial"
  | "anconeus";

export type JointId =
  | "neck_joint"
  | "shoulder_joint"
  | "elbow_joint"
  | "wrist_joint"
  | "thoracic_joint"
  | "lumbar_joint"
  | "hip_joint"
  | "knee_joint"
  | "ankle_joint";

export type TargetId = StandardMuscleId | AdvancedMuscleId | JointId;

export type AnimationMotionId =
  | "pushup"
  | "bench_press"
  | "incline_press"
  | "chest_fly"
  | "cable_crossover"
  | "dips"
  | "overhead_press"
  | "lateral_raise"
  | "front_raise"
  | "rear_delt_fly"
  | "face_pull"
  | "bicep_curl"
  | "hammer_curl"
  | "preacher_curl"
  | "wrist_curl"
  | "tricep_pushdown"
  | "skullcrusher"
  | "overhead_tricep"
  | "pullup"
  | "lat_pulldown"
  | "bent_row"
  | "cable_row"
  | "shrug"
  | "deadlift"
  | "rdl"
  | "back_extension"
  | "squat"
  | "lunge"
  | "leg_press"
  | "leg_extension"
  | "leg_curl"
  | "hip_thrust"
  | "calf_raise"
  | "crunch"
  | "leg_raise"
  | "plank"
  | "russian_twist"
  | "kettlebell_swing"
  | "glute_bridge"
  | "neck_mobility"
  | "shoulder_mobility"
  | "elbow_glide"
  | "wrist_mobility"
  | "cat_cow"
  | "hip_opener"
  | "knee_mobility"
  | "ankle_mobility"
  | "band_pull_apart"
  | "pec_deck_fly"
  | "reverse_pec_deck"
  | "machine_chest_press"
  | "machine_shoulder_press"
  | "smith_squat"
  | "smith_incline_press"
  | "cable_curl"
  | "seated_calf_raise"
  | "hip_abduction"
  | "hip_adduction"
  | "decline_press"
  | "incline_barbell_press"
  | "diamond_pushup"
  | "chin_up"
  | "straight_arm_pulldown"
  | "single_arm_row"
  | "reverse_curl"
  | "arnold_press"
  | "cable_lateral_raise"
  | "cable_crunch"
  | "hanging_knee_raise"
  | "side_plank"
  | "bulgarian_split_squat"
  | "sumo_deadlift"
  | "front_squat"
  | "good_morning"
  | "mountain_climber"
  | "barbell_shrug"
  | "db_tricep_kickback"
  | "reverse_wrist_curl"
  | "close_grip_bench"
  | "dead_bug"
  | "tbar_row"
  | "cable_overhead_tricep";

export interface TargetRegionInfo {
  id: TargetId;
  nameEn: string;
  nameBn: string;
  side: "front" | "back" | "both";
  group: "standard" | "advanced" | "joints";
  parentStandard?: StandardMuscleId;
  descriptionEn: string;
  descriptionBn: string;
}

export interface Exercise {
  id: string;
  nameEn: string;
  nameBn: string;
  equipment: Exclude<EquipmentId, "all">;
  difficulty: Difficulty;
  primaryStandard: StandardMuscleId[];
  primaryAdvanced: AdvancedMuscleId[];
  secondaryMuscles: string[];
  joints?: JointId[];
  isJointMobility?: boolean;
  motionId: AnimationMotionId;
  defaultSets: string;
  defaultReps: string;
  tempo: string;
  restSeconds: number;
  breathingEn: string;
  breathingBn: string;
  stepsEn: string[];
  stepsBn: string[];
  mistakesEn: string[];
  mistakesBn: string[];
}

export interface NutritionIngredient {
  nameEn: string;
  nameBn: string;
  portion: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface MicronutrientItem {
  nameEn: string;
  nameBn: string;
  amount: string;
  dailyValuePct: number;
}

export interface NutritionAnalysis {
  isFoodOrLabel: boolean;
  scanType: "meal" | "nutrition_label" | "packaged_food";
  dishNameEn: string;
  dishNameBn: string;
  servingEstimate: string;
  confidence: "high" | "medium" | "low";
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  sugarG: number;
  saturatedFatG: number;
  sodiumMg: number;
  cholesterolMg: number;
  ingredients: NutritionIngredient[];
  micronutrients: MicronutrientItem[];
  burnEstimate: {
    walkingMin: number;
    runningMin: number;
    strengthMin: number;
  };
  goalVerdictEn: string;
  goalVerdictBn: string;
  healthTipsEn: string[];
  healthTipsBn: string[];
}

export interface LoggedMeal {
  id: string;
  timestamp: string;
  multiplier: number;
  thumbnail?: string;
  analysis: NutritionAnalysis;
}

export interface DailyGoals {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface LoggedWorkoutItem {
  id: string;
  exerciseId: string;
  nameEn: string;
  nameBn: string;
  sets: Array<{
    reps: number;
    weightKg: number;
    completed: boolean;
  }>;
  addedAt: string;
}
