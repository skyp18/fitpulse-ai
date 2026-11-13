import { AppSettings, ChatMessage, GeminiModelId } from '../types/chat';
import { PERSONAS } from '../constants/models';

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

export interface GeminiResponse {
  text: string;
  isMock?: boolean;
}

/**
 * Validates a Gemini API Key by sending a minimal test query
 */
export async function testGeminiApiKey(apiKey: string): Promise<{ valid: boolean; error?: string }> {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    return { valid: false, error: 'API key cannot be empty' };
  }

  const endpoint = `${GEMINI_BASE_URL}/gemini-1.5-flash:generateContent?key=${trimmedKey}`;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: 'Ping' }] }],
        generationConfig: { maxOutputTokens: 2 },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      const errMsg = data?.error?.message || `HTTP ${res.status}: ${res.statusText}`;
      return { valid: false, error: errMsg };
    }

    return { valid: true };
  } catch (err: any) {
    return { valid: false, error: err?.message || 'Network error while validating key' };
  }
}

/**
 * Sends conversation to Gemini API with multi-turn history and FitPulse fitness coach instructions
 */
export async function sendGeminiChat({
  messages,
  settings,
  signal,
}: {
  messages: ChatMessage[];
  settings: AppSettings;
  signal?: AbortSignal;
}): Promise<GeminiResponse> {
  const apiKey = (settings.apiKey || '').trim();

  // If no API key provided, check if mock fallback is permitted
  if (!apiKey) {
    if (settings.useMockFallback) {
      await new Promise((r) => setTimeout(r, 900)); // realistic typing delay
      const lastUserMsg = messages[messages.length - 1]?.text || '';
      return {
        text: generateMockResponse(lastUserMsg, settings),
        isMock: true,
      };
    } else {
      throw new Error(
        'Gemini API key is required. Please tap Settings (⚙️) to enter your Google Gemini API key.'
      );
    }
  }

  // Determine system instruction for FitPulse
  const matchedPersona = PERSONAS.find((p) => p.id === settings.persona);
  const baseInstruction = matchedPersona?.instruction || PERSONAS[0].instruction;
  const systemText = settings.customInstruction
    ? `${baseInstruction}\n\nAdditional User Preferences: ${settings.customInstruction}`
    : baseInstruction;

  // Format multi-turn conversation
  const validHistory = messages
    .filter((m) => !m.isError && (m.role === 'user' || m.role === 'model'))
    .slice(-16);

  const contents = validHistory.map((m) => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.text }],
  }));

  const modelId: GeminiModelId = settings.selectedModel || 'gemini-2.5-flash';
  const endpoint = `${GEMINI_BASE_URL}/${modelId}:generateContent?key=${apiKey}`;

  const payload: any = {
    contents,
    generationConfig: {
      temperature: settings.temperature ?? 0.7,
      maxOutputTokens: 2048,
    },
    systemInstruction: {
      parts: [{ text: systemText }],
    },
  };

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal,
    });

    const data = await response.json();

    if (!response.ok) {
      const apiError = data?.error?.message || `API Error (${response.status})`;
      throw new Error(apiError);
    }

    const candidate = data?.candidates?.[0];
    const generatedText = candidate?.content?.parts?.map((p: any) => p.text).join('') || '';

    if (!generatedText) {
      throw new Error('Received an empty response from FitPulse.');
    }

    return { text: generatedText, isMock: false };
  } catch (error: any) {
    if (error.name === 'AbortError') {
      throw error;
    }

    if (
      settings.useMockFallback &&
      (error.message.includes('API_KEY') ||
        error.message.includes('403') ||
        error.message.includes('400'))
    ) {
      const lastUserMsg = messages[messages.length - 1]?.text || '';
      return {
        text:
          `⚠️ **API Notice**: ${error.message}\n\n---\n\n` +
          generateMockResponse(lastUserMsg, settings),
        isMock: true,
      };
    }

    throw error;
  }
}

/**
 * Intelligent simulation engine for demo mode / testing FitPulse without an API key
 */
function generateMockResponse(prompt: string, settings: AppSettings): string {
  const lower = prompt.toLowerCase();

  // Workouts / Splits / Hypertrophy
  if (
    lower.includes('split') ||
    lower.includes('hypertrophy') ||
    lower.includes('routine') ||
    lower.includes('workout') ||
    lower.includes('exercise') ||
    lower.includes('upper') ||
    lower.includes('lower')
  ) {
    return `### 🏋️ 4-Day Upper / Lower Hypertrophy Split

Here is a scientifically backed 4-day split designed to maximize muscle protein synthesis with optimal recovery windows:

#### **Day 1: Upper Body (Strength & Mass)**
- **Barbell Bench Press**: 4 sets × 6–8 reps (Rest: 2.5 min)
- **Barbell Bent-Over Row**: 4 sets × 6–8 reps (Rest: 2 min)
- **Incline Dumbbell Press**: 3 sets × 8–10 reps (Rest: 90 sec)
- **Lat Pulldown / Pull-ups**: 3 sets × 10–12 reps (Rest: 90 sec)
- **Overhead Dumbbell Triceps Extension**: 3 sets × 12 reps
- **Incline Dumbbell Biceps Curls**: 3 sets × 12 reps

#### **Day 2: Lower Body & Core**
- **Barbell Back Squat**: 4 sets × 6–8 reps (Rest: 3 min)
- **Romanian Deadlift (RDL)**: 3 sets × 8–10 reps (Rest: 2 min)
- **Bulgarian Split Squat**: 3 sets × 10 reps/leg (Rest: 90 sec)
- **Standing Calf Raises**: 4 sets × 12–15 reps
- **Hanging Leg Raises**: 3 sets × 12–15 reps

#### **Day 3: Rest & Active Recovery**
- 30-min brisk walk or light mobility yoga.

#### **Day 4: Upper Body (Volume & Hypertrophy)**
- **Standing Overhead Barbell Press**: 4 sets × 8 reps
- **Seated Cable Row**: 4 sets × 10–12 reps
- **Dumbbell Lateral Raises**: 4 sets × 12–15 reps (Strict form)
- **Cable Chest Flyes**: 3 sets × 12–15 reps (Peak squeeze)
- **Hammer Curls SS w/ Rope Triceps Pushdowns**: 3 sets × 12 reps

#### **Day 5: Lower Body & Posterior Chain**
- **Deadlift (Conventional or Trap Bar)**: 3 sets × 5 reps (Heavy)
- **Leg Press**: 3 sets × 10–12 reps
- **Lying Leg Curls**: 4 sets × 12 reps
- **Seated Calf Raises**: 3 sets × 15 reps

> **Pro Coach Tip**: Apply **Progressive Overload** by tracking weights and adding 1 rep or +1.25kg to your top sets every week.`;
  }

  // Nutrition / Macros / Meal Plan
  if (
    lower.includes('meal') ||
    lower.includes('macro') ||
    lower.includes('diet') ||
    lower.includes('protein') ||
    lower.includes('calorie') ||
    lower.includes('food') ||
    lower.includes('cut')
  ) {
    return `### 🥗 High-Protein Performance Meal Plan (2,300 kcal)

Here is a balanced daily macro plan optimized for lean muscle retention and energy:

#### **Target Daily Macros:**
- **Calories**: ~2,300 kcal
- **Protein**: 185g (32%)
- **Carbohydrates**: 230g (40%)
- **Fats**: 72g (28%)

---

#### 🍳 **Meal 1: Power Breakfast (8:00 AM)**
- 3 Whole Eggs + 2 Egg Whites scrambled with spinach & cherry tomatoes
- 2 slices 100% Sprouted Whole Grain Toast with 1/4 avocado
- 1 cup fresh Blueberries
- *Macros: 520 kcal | 38g Protein | 42g Carbs | 21g Fat*

#### 🍗 **Meal 2: Post-Workout Lunch (1:00 PM)**
- 180g Grilled Chicken Breast or Extra-Firm Tofu
- 1.5 cups Jasmine Rice or Quinoa
- 1 cup Steamed Broccoli & Zucchini drizzled with 1 tsp extra virgin olive oil
- *Macros: 650 kcal | 52g Protein | 78g Carbs | 12g Fat*

#### 🫐 **Meal 3: Mid-Day Recovery Shake (4:30 PM)**
- 1 scoop Whey Isolate or Plant Protein (Vanilla)
- 1 cup Unsweetened Almond Milk
- 1 Medium Banana
- 1 tbsp Natural Peanut Butter
- *Macros: 380 kcal | 32g Protein | 36g Carbs | 11g Fat*

#### 🥩 **Meal 4: Dinner (7:30 PM)**
- 180g Wild Salmon Fillet or Lean Flank Steak
- 250g Baked Sweet Potato
- Mixed Green Salad with balsamic glaze & pumpkin seeds
- *Macros: 620 kcal | 48g Protein | 48g Carbs | 23g Fat*

---

> **Hydration Rule**: Drink at least 3.5 liters of water daily, adding electrolytes during and after training sessions.`;
  }

  // Recovery / Soreness / Supplements
  if (
    lower.includes('sore') ||
    lower.includes('doms') ||
    lower.includes('recovery') ||
    lower.includes('sleep') ||
    lower.includes('creatine') ||
    lower.includes('supplement')
  ) {
    return `### ⚡ The Complete DOMS & Muscle Recovery Protocol

Delayed Onset Muscle Soreness (DOMS) peaks 24–48 hours post-session due to micro-tears in muscle fibers. Here is how to accelerate repair:

#### 1. Evidence-Based Recovery Pillars
- **Sleep Optimization**: 7.5 to 9 hours of quality sleep. Over 70% of natural growth hormone (GH) secretion occurs during deep Stage 3 NREM sleep.
- **Active Recovery (NEAT)**: 20–30 minutes of low-intensity cycling or walking increases blood flow and flushes metabolic waste without stressing the nervous system.
- **Contrast Showers / Hot-Cold Exposure**: 2 min hot, 30 sec cold cycles boost vascular dilation and decrease perceived soreness.

#### 2. Supplement Hierarchy:
- **Creatine Monohydrate**: 5g daily (no loading phase necessary). Boosts phosphocreatine stores for ATP regeneration.
- **Whey / Casein Protein**: Ensures a positive nitrogen balance for continuous muscle protein synthesis.
- **Magnesium Glycinate**: 300–400mg before bed to relax neuromuscular tension.
- **Omega-3 Fish Oil (EPA/DHA)**: 2g daily to reduce systemic chronic inflammation.`;
  }

  // General FitPulse Greeting
  return `### Welcome to FitPulse AI! ⚡

I am your personal **AI Fitness & Nutrition Strategist**. I can engineer customized workout programs, calculate precision macros, plan healthy meals, and guide your recovery.

#### What would you like to build today?
- **Custom Workout Split**: Upper/Lower, Push/Pull/Legs, Home Dumbbell, or HIIT.
- **Macro & Nutrition Plan**: Cutting, Bulking, or Recomposition meal plans.
- **Recovery & Form Coaching**: Squat/Deadlift mechanics, DOMS recovery, or supplement timing.

*Tip: Connect your Google Gemini API key in **Settings (⚙️)** to unlock real-time adaptive coaching!*`;
}
