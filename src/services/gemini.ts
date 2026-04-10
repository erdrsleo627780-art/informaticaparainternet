import { GoogleGenAI, Type } from "@google/genai";
import { Question, ProfileKey } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const geminiService = {
  async generateLevelingQuestions(profile: ProfileKey): Promise<Question[]> {
    const prompt = `Gere 5 questões de múltipla escolha para um teste de nivelamento de TI.
    Perfil do estudante: ${profile === 'ti' ? 'Técnico de TI (Hardware, Redes, SO)' : profile === 'web' ? 'Técnico para Internet (Web, BD, Cloud)' : 'Geral (Todos os temas)'}.
    As questões devem variar de fácil a difícil.
    Retorne em formato JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              text: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correctAnswer: { type: Type.INTEGER, description: "Índice da resposta correta (0-3)" },
              explanation: { type: Type.STRING },
              difficulty: { type: Type.STRING, enum: ["easy", "medium", "hard"] },
              category: { type: Type.STRING }
            },
            required: ["id", "text", "options", "correctAnswer", "explanation", "difficulty", "category"]
          }
        }
      }
    });

    try {
      return JSON.parse(response.text);
    } catch (e) {
      console.error("Failed to parse Gemini response", e);
      return [];
    }
  },

  async generateStudyQuestion(profile: ProfileKey, difficulty: string, category?: string): Promise<Question> {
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
  }
};
