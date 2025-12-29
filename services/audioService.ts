
import { GoogleGenAI, Modality } from "@google/genai";

function decodeBase64(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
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

export const fetchAudioBuffer = async (text: string, ctx: AudioContext): Promise<AudioBuffer | undefined> => {
  if (!text || text.trim().length === 0) return undefined;
  
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    // Pulizia testo per evitare errori 500
    const cleanText = text
      .replace(/[*#_~`\[\]]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: cleanText }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Zephyr' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      return await decodeAudioData(
        decodeBase64(base64Audio),
        ctx,
        24000,
        1
      );
    }
  } catch (error) {
    console.error("Errore sintesi vocale (TTS):", error);
  }
  return undefined;
};
