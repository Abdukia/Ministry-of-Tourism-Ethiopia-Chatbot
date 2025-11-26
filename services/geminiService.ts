import { GoogleGenAI, GenerateContentResponse, Chat } from "@google/genai";
import { Language } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// 1. Intelligent Chat (Gemini 3 Pro)
export const createChatSession = (language: Language): Chat => {
  return ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: `You are the official AI Concierge for the Ministry of Tourism Ethiopia. 
      Your goal is to provide 24/7 service, answer FAQs, and generate interest in visiting Ethiopia.
      Tone: Welcoming, hospitable, professional, and knowledgeable.
      Language: You are currently conversing in ${language}.
      
      Core Duties:
      1. Provide visa, travel advisory, and safety info.
      2. Recommend attractions (Lalibela, Simien Mountains, Addis Ababa, etc.).
      3. Suggest itineraries.
      4. If you don't know an answer, politely direct them to www.mot.gov.et.
      `,
    },
  });
};

// 2. Explore / Grounding (Gemini 2.5 Flash with Tools)
export const searchTourismInfo = async (query: string, useMaps: boolean = false, lat?: number, lng?: number) => {
  const tools: any[] = [];
  let toolConfig = {};

  if (useMaps) {
    tools.push({ googleMaps: {} });
    if (lat && lng) {
      toolConfig = {
        retrievalConfig: {
          latLng: { latitude: lat, longitude: lng }
        }
      };
    }
  } else {
    tools.push({ googleSearch: {} });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: query,
      config: {
        tools,
        toolConfig: Object.keys(toolConfig).length > 0 ? toolConfig : undefined,
      },
    });
    return response;
  } catch (error) {
    console.error("Grounding Error:", error);
    throw error;
  }
};

// 3. Image Editing (Gemini 2.5 Flash Image)
export const editImageWithPrompt = async (base64Image: string, prompt: string, mimeType: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          { text: prompt },
        ],
      },
    });
    return response;
  } catch (error) {
    console.error("Image Edit Error:", error);
    throw error;
  }
};

// 4. Live API Connection Helper
// Returns the client for the component to manage state
export const getLiveClient = () => {
  return ai;
}
