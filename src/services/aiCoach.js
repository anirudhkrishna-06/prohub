// src/services/aiCoach.js
import { GoogleGenerativeAI } from "@google/generative-ai";

class AICoachService {
  constructor() {
    // 🔥 PUT YOUR API KEY HERE
    const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

    if (!API_KEY || API_KEY.length < 20) {
      console.warn("⚠ No API Key found. AI running in MOCK MODE.");
      this.mockMode = true;
      return;
    }

    try {
      this.genAI = new GoogleGenerativeAI(API_KEY);
      this.model = this.genAI.getGenerativeModel({ model: "gemini-2.5-flash" }); // new stable version
      this.history = [];
      this.mockMode = false;
      console.log("✅ AI Coach connected successfully");
    } catch (err) {
      console.error("❌ Gemini init failed — Using fallback mock mode");
      this.mockMode = true;
    }
  }

  /* ============================================================
     ░█▀▄░█▀▀░█▀█░█▀▀░█▀█░▀█▀░▀█▀░█░█░█▀▀
     ░█▀▄░█▀▀░█▀█░█▀▀░█▀▀░░█░░░█░░█▀█░█▀▀
     ░▀▀░░▀▀▀░▀░▀░▀▀▀░▀░░░▀▀▀░░▀░░▀░▀░▀▀▀
     ============================================================ */

  async analyzeProductivityData(userData) {
    if (this.mockMode) return this.getMockAnalysis(userData);

    const prompt = this.createAnalysisPrompt(userData);

    try {
      const result = await this.model.generateContent(prompt);
      const output = result.response.text();

      const parsed = this.safeJSON(output);
      if (parsed) {
        return { success: true, data: parsed, rawResponse: output };
      }

      console.warn("⚠ AI returned invalid JSON — using fallback generator");
      return { success: true, data: this.getHeuristicAnalysis(userData) };

    } catch (err) {
      console.error("AI failed — returning mock", err);
      return this.getMockAnalysis(userData);
    }
  }

  /* ============================================================
     SAFER JSON EXTRACTOR → prevents crashes
     ============================================================ */
  safeJSON(text) {
    try {
      text = text.replace(/```json|```/g, "").trim();
      const match = text.match(/\{[\s\S]*\}/);
      return match ? JSON.parse(match[0]) : null;
    } catch {
      return null;
    }
  }

  /* ============================================================
     REAL PROMPT — Improved structure & clarity
     ============================================================ */
  createAnalysisPrompt(userData) {
    return `
You are a productivity & habit-building expert AI.

Analyze the user's productivity data and return pure JSON only.

USER PROJECTS:
${JSON.stringify(userData.projects || [], null, 2)}

ACADEMIC TASKS:
${JSON.stringify(userData.academicTasks || [], null, 2)}

PERSONAL COMMITMENTS:
${JSON.stringify(userData.personalCommitments || [], null, 2)}

STUDY STATS:
${JSON.stringify(userData.studyStats || {}, null, 2)}

Return a JSON like:

{
  "bottleneck": "biggest productivity blocker",
  "actionableAdvice": ["3 short practical tasks they must do today"],
  "motivation": "short emotional encouragement",
  "priorityOrder": ["top 5 priority actions"],
  "habitSuggestion": "1 habit to start today",
  "confidenceScore": 0-100
}
Only JSON. No explanation.`;
  }

  /* ============================================================
     FALLBACK #1 — Improved non-AI output
     ============================================================ */
  getHeuristicAnalysis(userData) {
    const tasks = userData.academicTasks || [];
    const pending = tasks.filter(t => !t.completed);

    return {
      bottleneck: pending.length ? `${pending[0].title} must be finished first` : "No urgent blockers",
      actionableAdvice: [
        pending.length ? `Complete ${pending[0].title} within next 2 hours` : "Review week goals",
        "Do a 25-minute deep work session",
        "Log task completion to stay accountable"
      ],
      motivation: "Small wins today → major progress in 7 days.",
      priorityOrder: pending.slice(0, 3).map(t => t.title),
      habitSuggestion: "Start every session with 5-minute planning",
      confidenceScore: 80
    };
  }

  /* ============================================================
     MOCK MODE — When API is missing
     ============================================================ */
  getMockAnalysis() {
    return {
      success: true,
      data: {
        bottleneck: "You have pending tasks requiring attention.",
        actionableAdvice: [
          "Complete one overdue task now",
          "Do 1 deep-focus Pomodoro",
          "Plan tomorrow in 3 bullet points"
        ],
        motivation: "Consistency beats intensity. One step is enough.",
        priorityOrder: ["Overdue task", "Next upcoming deadline", "Habit building"],
        habitSuggestion: "Start your day with one quick win",
        confidenceScore: 75
      }
    };
  }

  /* ============================================================
     SIMPLE AI CHAT RESPONSE
     ============================================================ */
  async generateChatResponse(message, userContext = {}) {
    if (this.mockMode) {
      return "🌟 Break your big task into dosa-sized pieces - easy to handle one at a time! What's cooking in your work today? 🍛";
    }

    try {
      const { projects = [], tasks = [], commitments = [] } = userContext;
      
      const contextSummary = projects.length > 0 
        ? `The user has ${projects.length} active projects and ${tasks.filter(t => !t.completed).length} pending tasks. `
        : '';
      
      const prompt = `
  You are Coach Kai, a friendly productivity coach who uses Indian context, movie examples, and warm motivation.

  **Current Context:** ${contextSummary}

  **User's Question:** "${message}"

  **Response Style:**
  - Be like a supportive friend who's also a productivity geek
  - Use Indian analogies (like "dosa-making", "train journeys", "chai breaks")
  - Reference Bollywood/Hollywood when helpful (3 Idiots, Dangal, Karate Kid, Rocky, etc.)
  - Keep it under 80 words - short and sweet
  - End with a smile or light question
  - Use emojis naturally (🌟✨💪☕️📚🎯🏏)

  **Example Responses:**
  - "That's a great question! Think of it like Sachin's batting focus - one ball at a time. Which task feels most 'in your zone' right now? 🏏"
  - "I hear you! Remember how M.S. Dhoni stays calm under pressure? Take 3 deep breaths, then tackle the smallest piece first. What's your 'first ball' today? 💪"
  - "Like a good masala chai - work needs the right mix of focus and breaks! Try 25 mins work, 5 mins stretch. Ready to try one pomodoro? ☕️"

  **Now respond to the user:**
  `;

      const res = await this.model.generateContent(prompt);
      let response = res.response.text();
      
      // Add more personality if response is generic
      response = this.addPersonalityTouch(response, userContext);
      
      return response;
    } catch (error) {
      return this.getFallbackResponse();
    }
  }
  
  getFallbackResponse() {
  const fallbacks = [
    "✨ Let's start with one tiny action. What feels doable in the next 30 minutes?",
    "🌟 Even the Taj Mahal was built one brick at a time! What's your first brick today?",
    "💪 Remember Shah Rukh's dialogue: 'Rishte mein toh hum tumhare...' - Stay connected to your goals! What's one step forward?",
    "☕️ Take a chai break, then tackle one small thing. What's calling your attention most?"
  ];
  
  return fallbacks[Math.floor(Math.random() * fallbacks.length)];
}

  async getMotivationalQuote() {
    if (this.mockMode)
      return "Every small win compounds. Keep moving.";

    const result = await this.model.generateContent("Give a 12-word productivity quote.");
    return result.response.text();
  }
}

export const getAICoach = () => new AICoachService();
