export interface Exercise {
  id: string;
  name: string;
  muscleGroup: string;
  equipment: string;
  instructions: string;
}

export const EXERCISES: Exercise[] = [
  { id: "bench-press", name: "Bench Press", muscleGroup: "Chest", equipment: "Barbell", instructions: "Lie on bench, lower bar to chest, press up." },
  { id: "incline-bench", name: "Incline Bench Press", muscleGroup: "Chest", equipment: "Barbell", instructions: "Set bench to 30-45°, press bar from upper chest." },
  { id: "dumbbell-flye", name: "Dumbbell Flye", muscleGroup: "Chest", equipment: "Dumbbell", instructions: "Lie on bench, arc dumbbells out and back together." },
  { id: "push-up", name: "Push-Up", muscleGroup: "Chest", equipment: "Bodyweight", instructions: "Hands shoulder-width apart, lower chest to floor, press up." },
  { id: "cable-crossover", name: "Cable Crossover", muscleGroup: "Chest", equipment: "Cable", instructions: "Pull cables from high to low in front of chest." },
  { id: "squat", name: "Squat", muscleGroup: "Legs", equipment: "Barbell", instructions: "Bar on upper back, squat until thighs parallel to floor." },
  { id: "leg-press", name: "Leg Press", muscleGroup: "Legs", equipment: "Machine", instructions: "Press plate away from body, don't lock knees." },
  { id: "lunges", name: "Lunges", muscleGroup: "Legs", equipment: "Bodyweight", instructions: "Step forward, lower back knee toward floor, alternate legs." },
  { id: "leg-extension", name: "Leg Extension", muscleGroup: "Legs", equipment: "Machine", instructions: "Sit, extend legs until straight, lower slowly." },
  { id: "leg-curl", name: "Leg Curl", muscleGroup: "Legs", equipment: "Machine", instructions: "Lie face down, curl heels toward glutes." },
  { id: "romanian-deadlift", name: "Romanian Deadlift", muscleGroup: "Legs", equipment: "Barbell", instructions: "Hip hinge with slight knee bend, lower bar along legs." },
  { id: "calf-raise", name: "Calf Raise", muscleGroup: "Legs", equipment: "Machine", instructions: "Rise onto toes, hold briefly, lower controlled." },
  { id: "deadlift", name: "Deadlift", muscleGroup: "Back", equipment: "Barbell", instructions: "Pull bar from floor to hip height, keep back neutral." },
  { id: "pull-up", name: "Pull-Up", muscleGroup: "Back", equipment: "Bodyweight", instructions: "Hang from bar, pull chin above bar, lower controlled." },
  { id: "lat-pulldown", name: "Lat Pulldown", muscleGroup: "Back", equipment: "Cable", instructions: "Pull bar to upper chest, squeeze lats." },
  { id: "seated-row", name: "Seated Cable Row", muscleGroup: "Back", equipment: "Cable", instructions: "Pull handle to abdomen, keep torso upright." },
  { id: "bent-over-row", name: "Bent-Over Row", muscleGroup: "Back", equipment: "Barbell", instructions: "Hinge at hips, pull bar to lower chest." },
  { id: "t-bar-row", name: "T-Bar Row", muscleGroup: "Back", equipment: "Barbell", instructions: "Straddle bar, pull to chest." },
  { id: "ohp", name: "Overhead Press", muscleGroup: "Shoulders", equipment: "Barbell", instructions: "Press bar from shoulders to overhead." },
  { id: "dumbbell-press", name: "Dumbbell Shoulder Press", muscleGroup: "Shoulders", equipment: "Dumbbell", instructions: "Press dumbbells from shoulder height to overhead." },
  { id: "lateral-raise", name: "Lateral Raise", muscleGroup: "Shoulders", equipment: "Dumbbell", instructions: "Raise arms to sides until parallel to floor." },
  { id: "front-raise", name: "Front Raise", muscleGroup: "Shoulders", equipment: "Dumbbell", instructions: "Raise arms in front until parallel to floor." },
  { id: "face-pull", name: "Face Pull", muscleGroup: "Shoulders", equipment: "Cable", instructions: "Pull rope to face level, flare elbows out." },
  { id: "bicep-curl", name: "Bicep Curl", muscleGroup: "Arms", equipment: "Dumbbell", instructions: "Curl weight from hip to shoulder, supinate wrist." },
  { id: "hammer-curl", name: "Hammer Curl", muscleGroup: "Arms", equipment: "Dumbbell", instructions: "Curl with neutral grip (thumbs up)." },
  { id: "barbell-curl", name: "Barbell Curl", muscleGroup: "Arms", equipment: "Barbell", instructions: "Curl bar from hips to chest, keep elbows still." },
  { id: "tricep-dip", name: "Tricep Dip", muscleGroup: "Arms", equipment: "Bodyweight", instructions: "Lower body between parallel bars, press back up." },
  { id: "tricep-pushdown", name: "Tricep Pushdown", muscleGroup: "Arms", equipment: "Cable", instructions: "Push rope or bar downward, extend elbows fully." },
  { id: "skull-crusher", name: "Skull Crusher", muscleGroup: "Arms", equipment: "Barbell", instructions: "Lower bar to forehead, extend arms to press up." },
  { id: "plank", name: "Plank", muscleGroup: "Core", equipment: "Bodyweight", instructions: "Hold push-up position, keep body straight." },
  { id: "crunch", name: "Crunch", muscleGroup: "Core", equipment: "Bodyweight", instructions: "Curl shoulders toward knees, keep lower back down." },
  { id: "russian-twist", name: "Russian Twist", muscleGroup: "Core", equipment: "Bodyweight", instructions: "Sit at 45°, rotate torso side to side." },
  { id: "leg-raise", name: "Leg Raise", muscleGroup: "Core", equipment: "Bodyweight", instructions: "Lie flat, raise legs to 90°, lower slowly." },
  { id: "ab-wheel", name: "Ab Wheel Rollout", muscleGroup: "Core", equipment: "Ab Wheel", instructions: "Roll forward keeping core tight, pull back." },
  { id: "running", name: "Running", muscleGroup: "Cardio", equipment: "Bodyweight", instructions: "Maintain steady pace, land mid-foot." },
  { id: "cycling", name: "Cycling", muscleGroup: "Cardio", equipment: "Bike", instructions: "Maintain cadence, adjust resistance as needed." },
  { id: "jump-rope", name: "Jump Rope", muscleGroup: "Cardio", equipment: "Jump Rope", instructions: "Jump with light hops, keep elbows close to body." },
  { id: "burpee", name: "Burpee", muscleGroup: "Cardio", equipment: "Bodyweight", instructions: "Jump, drop to push-up position, push up, jump again." },
  { id: "mountain-climber", name: "Mountain Climber", muscleGroup: "Cardio", equipment: "Bodyweight", instructions: "From push-up position, alternate driving knees to chest." },
  { id: "box-jump", name: "Box Jump", muscleGroup: "Cardio", equipment: "Box", instructions: "Jump onto box, land softly, step down." },
  { id: "hip-thrust", name: "Hip Thrust", muscleGroup: "Legs", equipment: "Barbell", instructions: "Back on bench, drive hips up with barbell across hips." },
  { id: "cable-fly", name: "Cable Fly", muscleGroup: "Chest", equipment: "Cable", instructions: "Pull cables from sides to center in arc motion." },
];

export const MUSCLE_GROUPS = ["All", "Chest", "Back", "Legs", "Shoulders", "Arms", "Core", "Cardio"] as const;
