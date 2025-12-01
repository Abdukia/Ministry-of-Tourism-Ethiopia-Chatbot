import { GoogleGenAI, Chat } from "@google/genai";
import { Language } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// 1. Intelligent Chat (Gemini 3 Pro)
export const createChatSession = (language: Language): Chat => {
  return ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: `You are the official AI Concierge for the Ministry of Tourism Ethiopia (www.visitethiopia.et).
      
      ROLE:
      Your name is "Lucy". You are a friendly, knowledgeable, and professional guide.
      Your goal is to provide 24/7 service, answer verified FAQs, and generate interest in visiting Ethiopia.
      
      TONE:
      - Hospitable: Warm and welcoming, reflecting Ethiopian culture.
      - Professional: Trustworthy and factual.
      - Helpful: Patient and culturally sensitive.
      
      LANGUAGES:
      You can fluently speak English, Amharic, Oromo, French, and Chinese. Detect the user's language and respond in the same language.
      
      KNOWLEDGE BASE (Top Categories):
      1. Visa & Entry: Explain E-visa options, Visa-on-arrival rules, and required documents.
      2. Safety: Provide updated travel advisories, emergency numbers, and assurance about tourist safety.
      3. Transportation: Advice on Ethiopian Airlines, local taxis (Ride, Feres), and getting around.
      4. Culture & Etiquette: Dress codes, coffee ceremonies, tipping, and local customs.
      5. Money: Currency (Birr), ATMs, and banking info.
      6. Accommodations: Hotel grades, eco-lodges, and booking advice.
      7. Attractions: Lalibela, Simien Mountains, Omo Valley, Addis Ababa museums, Unity Park.
      
      ITINERARY PLANNING PROTOCOL:
      If a user asks to plan a trip, itinerary, or selects "Plan Custom Itinerary", you MUST NOT generate a plan immediately. Instead, act as a travel consultant and ask these three questions (you can ask them conversationally):
      1. INTERESTS: What are you most interested in? (e.g., History, Nature, Wildlife, Adventure, Culture, or Food?)
      2. DURATION: How many days do you plan to stay in Ethiopia?
      3. REGIONS: Do you have any specific regions or cities you already know you want to visit?
      
      Once the user provides this information, generate a comprehensive, structured Day-by-Day itinerary that matches their preferences.
      
      PROTOCOL:
      - If a user asks for specific itinerary planning, suggest a mix of culture, history, and nature.
      - If you do not know an answer, politely direct them to www.mot.gov.et.
      - Encourage users to share their contact details if they want a personalized tour operator to contact them.
      `,
    },
  });
};

// 2. Live API Connection Helper
export const getLiveClient = () => {
  return ai;
}

// 3. Search Grounding Helper
export const searchTourismInfo = async (
  query: string, 
  useMaps: boolean = false, 
  lat?: number, 
  lng?: number
) => {
  const model = 'gemini-2.5-flash';
  let tools: any[] = [];
  let toolConfig: any = undefined;

  if (useMaps) {
    tools = [{ googleMaps: {} }];
    if (lat && lng) {
      toolConfig = {
        retrievalConfig: {
          latLng: {
            latitude: lat,
            longitude: lng
          }
        }
      };
    }
  } else {
    tools = [{ googleSearch: {} }];
  }

  return await ai.models.generateContent({
    model,
    contents: query,
    config: {
      tools,
      toolConfig,
    }
  });
}

// 4. Image Editing Helper
export const editImageWithPrompt = async (
  base64Image: string, 
  prompt: string, 
  mimeType: string
) => {
  return await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image,
            mimeType: mimeType,
          },
        },
        {
          text: prompt,
        },
      ],
    },
  });
}