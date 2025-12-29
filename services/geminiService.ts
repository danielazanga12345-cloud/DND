
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { DM_SYSTEM_PROMPT } from "../constants";
import { Message, Character } from "../types";

export const generateImage = async (prompt: string): Promise<string | undefined> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { 
        parts: [{ text: `High-quality fantasy RPG scene art, style of Dungeons & Dragons, dark fantasy, Baldur's Gate lore: ${prompt}` }] 
      },
      config: {
        imageConfig: { aspectRatio: "1:1" }
      }
    });

    const candidate = response.candidates?.[0];
    if (candidate?.content?.parts) {
      for (const part of candidate.content.parts) {
        if (part.inlineData?.data && part.inlineData.data.length > 100) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
  } catch (error) {
    console.error("Image generation error:", error);
  }
  return undefined;
};

export const getDMResponseStream = async (
  history: Message[],
  character: Character,
  userInput: string,
  lastRoll?: string,
  onChunk?: (text: string) => void
): Promise<{ fullText: string, imagePrompt?: string }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const contents = history.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.text }]
  }));

  const charContext = `[Character: ${character.name}, ${character.race} ${character.class}. HP:${character.hp.current}/${character.hp.max}. AC:${character.ac}]`;
  const currentPrompt = lastRoll 
    ? `${charContext}\nRisultato Dado: ${lastRoll}\nGiocatore: ${userInput}`
    : `${charContext}\nGiocatore: ${userInput}`;

  contents.push({ role: 'user', parts: [{ text: currentPrompt }] });

  try {
    const responseStream = await ai.models.generateContentStream({
      model: "gemini-3-flash-preview",
      contents: contents,
      config: {
        systemInstruction: DM_SYSTEM_PROMPT,
        temperature: 0.8,
      },
    });

    let fullText = "";
    for await (const chunk of responseStream) {
      const textChunk = chunk.text || "";
      fullText += textChunk;
      if (onChunk) onChunk(fullText);
    }

    let imagePrompt: string | undefined;
    const imageMatch = fullText.match(/\[IMAGE:\s*(.*?)\]/);
    if (imageMatch) {
      imagePrompt = imageMatch[1];
      fullText = fullText.replace(/\[IMAGE:\s*.*?\]/, "").trim();
    }

    return { fullText, imagePrompt };
  } catch (error) {
    console.error("Gemini Error:", error);
    return { fullText: "Le ombre sembrano soffocare la tua voce... (Errore di connessione)" };
  }
};
