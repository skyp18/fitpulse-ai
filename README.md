# FitPulse AI — Your AI Fitness & Nutrition Strategist 🏋️‍♂️🥗

A state-of-the-art, cross-platform conversational AI app built with **React Native**, **Expo (SDK 58)**, and **TypeScript**, powered by **Google Gemini API** (`gemini-2.5-flash`, `gemini-1.5-flash`, `gemini-1.5-pro`, and `gemini-2.0-flash`).

Designed with a high-end athletic UI (inspired by Apple Fitness+, Whoop, and Linear), featuring multi-session chat histories, periodized workout programming, macronutrient & meal planning, and recovery tracking.

---

## ✨ Features

- 🏋️ **Workout Split Generator**: Periodized hypertrophy, strength, push/pull/legs, and home dumbbell splits with progressive overload cues, sets, reps, and rest timers.
- 🥗 **Precision Macro & Meal Planning**: Custom calorie targets, macro ratios (protein/carbs/fats), high-satiety recipes, and dietary preference support (Vegan, Keto, High-Protein, Low-FODMAP).
- ⚡ **Recovery & Sleep Protocols**: DOMS reduction guides, active recovery routines, joint mobility drills, and evidence-based supplement timing.
- ⚡ **Google Gemini API Integration**: Multi-turn chat reasoning powered by Gemini 2.5 Flash, 1.5 Flash, 1.5 Pro, and experimental 2.0 Flash.
- 📱 **Collapsible Sidebar & Multi-Session History**:
  - `+ New Plan` button with `⌘N` shortcut hint.
  - Recent conversation list with persistent local storage (`AsyncStorage`).
  - Active chat switching and one-tap conversation deletion.
- 📜 **Smooth & Bounded Scrolling Engine**:
  - Fully constrained scroll containers with visible scrollbar.
  - Floating **"Jump to latest"** button when scrolled up.
  - Smart auto-scrolling that respects manual reading position without jumping.
- 💻 **macOS-Style Code Blocks**: Formatted code windows with traffic-light dots (`🔴 🟡 🟢`), syntax tags, and 1-tap **Copy Code**.
- 🎨 **Athletic Themes**:
  - **Dark**: Deep Athletic Carbon & Vibrant Emerald (`#10B981`)
  - **Midnight**: Neon Flame & Amber (`#F59E0B`)
  - **Light**: Crisp Health Club Minimalist
- 🛠️ **In-App API Key Manager**:
  - Test and validate your Gemini API key in real-time with instant connection check.
  - Or configure via `.env` file (`EXPO_PUBLIC_GEMINI_API_KEY`).
- 💡 **Instant Demo Simulation Mode**: Ready to test out of the box with intelligent simulated coaching responses even without an API key!
- 📤 **Transcript Export**: 1-tap copy of the entire formatted conversation transcript.

---

## 🚀 Quick Start

### 1. Clone & Install
```bash
git clone https://github.com/YOUR_USERNAME/fitpulse-ai.git
cd fitpulse-ai
npm install
```

### 2. Configure Gemini API Key (Optional)
You can configure your key directly in the app's **Settings (⚙️)** modal, or add it to `.env`:
```bash
cp .env.example .env
```
Inside `.env`:
```env
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
```
*(Get a free key at [Google AI Studio](https://aistudio.google.com/app/apikey))*

---

## 📱 Running the App

### Web Browser:
```bash
npm run web
```
Opens in your browser at `http://localhost:8081`.

### Mobile (iOS / Android via Expo Go):
```bash
npx expo start
```
Scan the displayed QR code with the **Expo Go** app on your phone.

---

## 📂 Project Structure

```
expo-chatbot/
├── src/
│   ├── api/
│   │   └── gemini.ts           # Gemini REST API service, validator & fitness simulation engine
│   ├── components/
│   │   ├── ChatHeader.tsx      # Header with model badge, session title, export & settings
│   │   ├── ChatInput.tsx       # Floating command bar with auto-expanding input & disclaimer
│   │   ├── MessageBubble.tsx   # Markdown parser, macOS code block viewer & thumbs feedback
│   │   ├── QuickPrompts.tsx    # Fitness hero with workout & nutrition starter cards
│   │   ├── SettingsModal.tsx   # Modal for API key validation, model picker & dietary instructions
│   │   ├── Sidebar.tsx         # Multi-session drawer with recent workouts & + New Plan
│   │   └── TypingIndicator.tsx # 3-dot pulse animation
│   ├── constants/
│   │   ├── models.ts           # Gemini models, fitness personas & suggested workout prompts
│   │   └── themes.ts           # Athletic color palettes (Dark Carbon, Midnight Flame, Light)
│   ├── hooks/
│   │   └── useChat.ts          # State management, session switching & abort controllers
│   ├── types/
│   │   └── chat.ts             # TypeScript definitions for messages, sessions, and personas
│   └── utils/
│       └── storage.ts          # AsyncStorage helper for multi-session persistence
├── App.tsx                     # Main layout with responsive sidebar & smooth scroll FlatList
├── app.json                    # Expo metadata & permissions
├── .env.example                # Environment variables template
├── tsconfig.json               # TypeScript configuration
└── package.json                # Project dependencies
```

---

## 📄 License
MIT
