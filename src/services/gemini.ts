import { GoogleGenAI, Type } from "@google/genai";
import { Question, ProfileKey } from "../types";
import { OFFLINE_QUESTIONS } from "../constants/offlineQuestions";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const geminiService = {
  async generateStudyQuestion(profile: ProfileKey, difficulty: string, category?: string): Promise<Question> {
    try {
      const prompt = `Gere 1 questão de múltipla escolha de TI.
      Perfil: ${profile}. Dificuldade: ${difficulty}. ${category ? `Categoria: ${category}` : ''}.
      Retorne em formato JSON.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              text: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correctAnswer: { type: Type.INTEGER },
              explanation: { type: Type.STRING },
              difficulty: { type: Type.STRING },
              category: { type: Type.STRING }
            },
            required: ["id", "text", "options", "correctAnswer", "explanation", "difficulty", "category"]
          }
        }
      });

      return JSON.parse(response.text);
    } catch (error) {
      console.warn("AI generation failed, falling back to offline questions:", error);
      return this.getOfflineQuestion(profile);
    }
  },

  getOfflineQuestion(profile: ProfileKey): Question {
    const questions = OFFLINE_QUESTIONS[profile] || OFFLINE_QUESTIONS.full;
    const randomIndex = Math.floor(Math.random() * questions.length);
    return {
      ...questions[randomIndex],
      id: `offline-${Date.now()}`
    };
  }
};
