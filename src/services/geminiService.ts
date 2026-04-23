import { GoogleGenAI, Type } from "@google/genai";
import { TranslationResult } from "../constants";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || "" 
});

export const translateText = async (
  text: string,
  targetLanguage: string,
  sourceLanguage: string = "Auto-detect"
): Promise<TranslationResult> => {
  if (!text.trim()) {
    throw new Error("Input text is empty");
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Translate the following text to ${targetLanguage}. 
      Source language hint: ${sourceLanguage}. 
      Return the result as a JSON object with 'detectedLanguage' and 'translatedText'.
      
      Input text: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detectedLanguage: {
              type: Type.STRING,
              description: "The name of the source language detected",
            },
            translatedText: {
              type: Type.STRING,
              description: "The translated version of the text",
            },
          },
          required: ["detectedLanguage", "translatedText"],
        },
      },
    });

    const result = JSON.parse(response.text || "{}");
    
    if (!result.translatedText) {
      throw new Error("Failed to get translation from AI");
    }

    return {
      detectedLanguage: result.detectedLanguage,
      translatedText: result.translatedText,
    };
  } catch (error) {
    console.error("Gemini Translation Error:", error);
    throw error;
  }
};
