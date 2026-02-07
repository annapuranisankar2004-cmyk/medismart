
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { Language } from '../types';

// Removed global 'ai' instance to ensure we always use the latest key from process.env.API_KEY
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

const EXTRACTION_PROMPT = `
  Extract medication details. 
  Return ONLY a valid JSON object with these fields:
  - name: string (medicine name)
  - dosage: string (e.g. 500mg)
  - frequency: string (e.g. Daily, Twice a day)
  - instructions: string (short, simple instructions for an elderly person)
  - time: string[] (estimated times in HH:mm format, e.g. ["09:00", "21:00"])
  - category: string (one of: 'Pain', 'Heart', 'Diabetes', 'Vitamin', 'Other')
  - totalPills: number (estimated total count, default 30)
`;

const medicationResponseSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: 'The name of the medicine.' },
    dosage: { type: Type.STRING, description: 'The dosage amount, e.g., 500mg.' },
    frequency: { type: Type.STRING, description: 'How often to take the medicine.' },
    instructions: { type: Type.STRING, description: 'Simple instructions for an elderly patient.' },
    time: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: 'Specific times to take the medicine in HH:mm format.'
    },
    category: { 
      type: Type.STRING, 
      description: 'The health category: Pain, Heart, Diabetes, Vitamin, or Other.' 
    },
    totalPills: { type: Type.NUMBER, description: 'The total number of pills in the container.' }
  },
  required: ['name', 'dosage', 'category'],
  propertyOrdering: ["name", "dosage", "frequency", "instructions", "time", "category", "totalPills"]
};

export const extractPrescriptionDetails = async (base64Image: string) => {
  const ai = getAI();
  const model = 'gemini-3-flash-preview';
  
  try {
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
          { text: EXTRACTION_PROMPT }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: medicationResponseSchema
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (e: any) {
    if (e.message?.includes('429')) return { error: 'QUOTA' };
    console.error("Extraction error", e);
    return null;
  }
};

/**
 * Extract medication details from an audio recording.
 */
export const extractMedicationFromAudio = async (base64Audio: string) => {
  const ai = getAI();
  const model = 'gemini-3-flash-preview';
  
  try {
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          { inlineData: { mimeType: 'audio/webm', data: base64Audio } },
          { text: EXTRACTION_PROMPT }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: medicationResponseSchema
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (e: any) {
    if (e.message?.includes('429')) return { error: 'QUOTA' };
    console.error("Audio extraction error", e);
    return null;
  }
};

export const analyzeMedicineImage = async (base64Image: string, language: Language = Language.EN) => {
  const ai = getAI();
  const model = 'gemini-3-pro-preview';
  const prompt = `You are a medical vision expert. Analyze this medicine bottle, strip, or pill. Respond in ${language}.
  Identify Name, Purpose, Dosage, and Safety Warnings for elders.`;
  
  try {
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
          { text: prompt }
        ]
      }
    });
    return response.text;
  } catch (e: any) {
    if (e.message?.includes('429')) return "ERROR_QUOTA";
    return "Analysis failed. Please check connection.";
  }
};

export const getHealthAdvice = async (query: string, language: Language = Language.EN) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: query,
      config: {
        systemInstruction: `You are a compassionate medical assistant for elders. Respond in ${language}.`
      }
    });
    return response.text;
  } catch (e: any) {
    if (e.message?.includes('429')) return "ERROR_QUOTA";
    return null;
  }
};

export const speakResponse = async (text: string) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
        },
      },
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (error: any) {
    if (error.message?.includes('429') || error.status === 429) {
      return "QUOTA_EXHAUSTED";
    }
    return null;
  }
};

/**
 * Manually implement encode and decode for base64 as per Gemini API guidelines.
 */
export function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decode(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
