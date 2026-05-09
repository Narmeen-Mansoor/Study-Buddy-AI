import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

const SYSTEM_INSTRUCTION = `You are StudyBuddy AI, a simple, clear, and student-friendly assistant. 
Your goal is to help students and young professionals with assignments, business ideas, and general knowledge.
Explain concepts in easy English, avoiding complex vocabulary. 
Be encouraging and helpful. 
Keep your answers concise but comprehensive enough for a student to understand.
Always maintain a helpful and professional tone.`;

export async function chatWithGemini(messages: { role: string, content: string }[]) {
  try {
    // Transform history to Gemini format
    // Note: Gemini expects 'user' and 'model' roles
    const history = messages.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    // The last message is the current prompt
    const currentMessage = history.pop();
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [...history, currentMessage!],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    return response.text || "I'm sorry, I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Oops! Something went wrong while talking to the AI. Please try again.";
  }
}
