import { GoogleGenAI, Type } from "@google/genai";

export const findTranscript = async (url: string): Promise<{ content: string; title: string; isExact: boolean }> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please check your environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Use gemini-3-pro-preview for robust search and reasoning
  const model = "gemini-3-pro-preview";

  const prompt = `
    I need the transcript or lyrics for the following YouTube video: ${url}.
    
    Please use Google Search to find the full transcript, subtitles, or lyrics.
    
    1. If it is a music video, please prioritize finding the lyrics.
    2. If it is a speech, lecture, or news clip, find the verbatim transcript.
    3. If you can only find a summary or description, provide that but mark it as not exact.
    
    Return the extracted text cleanly.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "The exact title of the video or song."
            },
            content: {
              type: Type.STRING,
              description: "The full body of the transcript or lyrics."
            },
            isExact: {
              type: Type.BOOLEAN,
              description: "Set to true if this is an actual transcript/lyrics, false if it is a summary."
            }
          },
          required: ["title", "content", "isExact"]
        }
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response received from AI.");
    }

    const result = JSON.parse(resultText);

    return { 
      title: result.title || "Unknown Video", 
      content: result.content || "No content found.",
      isExact: result.isExact ?? false
    };

  } catch (error: any) {
    console.error("Gemini Search Error:", error);
    throw new Error(error.message || "Failed to fetch transcript information.");
  }
};