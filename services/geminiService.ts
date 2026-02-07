
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { RecipeData } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

/**
 * Fetches a recipe based on ingredients using Gemini 3 Flash.
 */
export const getRecipeRecommendation = async (ingredients: string): Promise<RecipeData> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `다음 재료를 활용한 맛있는 레시피를 추천해주세요: ${ingredients}. JSON 형식으로 답변해주세요.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
          steps: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["title", "description", "ingredients", "steps"],
      },
    },
  });

  const text = response.text || "{}";
  return JSON.parse(text) as RecipeData;
};

/**
 * Generates an image of the dish using Gemini 2.5 Flash Image.
 */
export const generateDishImage = async (dishTitle: string): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { text: `A highly professional, appetizing food photography of a dish called: ${dishTitle}. High resolution, 4k, delicious lighting.` }
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  const part = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
  if (part?.inlineData?.data) {
    return `data:image/png;base64,${part.inlineData.data}`;
  }
  
  throw new Error("Failed to generate image.");
};

/**
 * Edits an existing image based on a text prompt using Gemini 2.5 Flash Image.
 */
export const editDishImage = async (base64Image: string, editPrompt: string): Promise<string> => {
  const ai = getAI();
  
  // Extract base64 content if it has the data URI prefix
  const pureBase64 = base64Image.includes(',') ? base64Image.split(',')[1] : base64Image;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: pureBase64,
            mimeType: 'image/png'
          }
        },
        { text: editPrompt }
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  const part = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
  if (part?.inlineData?.data) {
    return `data:image/png;base64,${part.inlineData.data}`;
  }
  
  throw new Error("Failed to edit image.");
};
