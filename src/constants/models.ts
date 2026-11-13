import { GeminiModelId, ModelOption, PersonaOption } from '../types/chat';

export const GEMINI_MODELS: ModelOption[] = [
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    description: 'Fastest real-time workout & meal plan generation (recommended)',
    badge: 'Recommended',
  },
  {
    id: 'gemini-1.5-flash',
    name: 'Gemini 1.5 Flash',
    description: 'High speed, ideal for quick calorie lookups & form advice',
    badge: 'Fast',
  },
  {
    id: 'gemini-1.5-pro',
    name: 'Gemini 1.5 Pro',
    description: 'Deep biomechanical analysis, periodization & clinical nutrition',
    badge: 'Pro Coach',
  },
  {
    id: 'gemini-2.0-flash',
    name: 'Gemini 2.0 Flash',
    description: 'Next-gen experimental Flash model',
    badge: 'Experimental',
  },
];

export const PERSONAS: PersonaOption[] = [
  {
    id: 'coach',
    title: 'Strength & Hypertrophy Coach',
    instruction:
      'You are FitPulse, an elite CSCS-certified Strength & Conditioning Coach and sports biomechanist. Provide structured workout splits, progressive overload protocols, exercise cues, sets, reps, and RPE/rest guidance.',
    icon: 'barbell',
  },
  {
    id: 'nutritionist',
    title: 'Performance Nutritionist',
    instruction:
      'You are a Certified Sports Nutritionist (CISSN). Provide evidence-based macronutrient breakdowns, healthy meal plans, grocery shopping lists, micronutrient balance, and pre/post-workout meal timing.',
    icon: 'nutrition',
  },
  {
    id: 'fatloss',
    title: 'Body Recomposition Strategist',
    instruction:
      'You specialize in sustainable fat loss and muscle preservation. Advise on moderate caloric deficits, high-satiety foods, cardio/NEAT management, and overcoming weight loss plateaus.',
    icon: 'flame',
  },
  {
    id: 'mobility',
    title: 'Mobility & Recovery Specialist',
    instruction:
      'You are a corrective exercise and physical therapy advisor. Provide joint mobility drills, active recovery routines, post-workout stretches, sleep hygiene, and injury prevention techniques.',
    icon: 'fitness',
  },
  {
    id: 'quick',
    title: 'Quick Macro & Workout Bulletins',
    instruction:
      'You provide ultra-concise, bulleted answers. Get straight to the exercises, sets, reps, calories, and macros without fluff.',
    icon: 'flash',
  },
];

export const SUGGESTED_PROMPTS = [
  {
    category: '🏋️ Workout Routines & Splits',
    prompts: [
      'Design a 4-day Upper/Lower hypertrophy split with sets and reps',
      'Give me a 20-minute dumbbell-only HIIT workout to burn fat at home',
    ],
  },
  {
    category: '🥗 Meal Plans & Macro Tracking',
    prompts: [
      'Create a 2,300 kcal high-protein meal plan (180g protein) with easy recipes',
      'Calculate my daily maintenance calories and cutting macros (75kg, active)',
    ],
  },
  {
    category: '⚡ Recovery, Form & Supplements',
    prompts: [
      'How to cure extreme DOMS muscle soreness and optimize sleep recovery',
      'Complete guide to creatine monohydrate: dosage, timing, and myths',
    ],
  },
];
