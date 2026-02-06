import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, MealType, ScanResult } from "../types";

const processFile = async (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        // Remove the Data URL prefix (e.g., "data:video/mp4;base64,")
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      } else {
        reject(new Error('Failed to process file'));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const analyzeFoodVideo = async (
  videoBlob: Blob,
  userProfile: UserProfile,
  mealType: MealType
): Promise<ScanResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  // Convert Blob to Base64
  const base64Data = await processFile(videoBlob);

  const prompt = `
    You are an expert AI Nutritionist. 
    Analyze the provided video of a meal. The user has recorded a 360-degree view (or similar) of their food.
    
    User Profile:
    - Age: ${userProfile.age}
    - Gender: ${userProfile.gender}
    - Height: ${userProfile.height}cm
    - Weight: ${userProfile.weight}kg
    - Goal: ${userProfile.goal}
    - Allergies: ${userProfile.allergies || 'None'}
    - Diet: ${userProfile.dietaryRestrictions || 'None'}
    
    Target Meal: ${mealType}

    Tasks:
    1. Identify the food items.
    2. Estimate the total calories for the portion shown.
    3. Estimate macronutrients (Protein, Carbs, Fats in grams).
    4. Determine if the user should eat this based on their goal, allergies, and time of day.
    5. Provide a suitability score (0-100), where 100 is perfect for their goals/health.
    6. Provide specific portion advice (e.g., "Eat half," "Good portion").
    7. List any health warnings (e.g., "High sodium," "Contains allergens").

    Return the response in strict JSON format matching the schema.
  `;

  try {
    // Using gemini-3-flash-preview as it supports multimodal input and is optimized for speed/efficiency
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: videoBlob.type || 'video/mp4',
              data: base64Data
            }
          },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            foodName: { type: Type.STRING },
            calories: { type: Type.NUMBER },
            macros: {
              type: Type.OBJECT,
              properties: {
                protein: { type: Type.NUMBER },
                carbs: { type: Type.NUMBER },
                fats: { type: Type.NUMBER },
              }
            },
            suitabilityScore: { type: Type.NUMBER },
            recommendation: { type: Type.STRING, enum: ['Recommended', 'Moderate', 'Avoid'] },
            reasoning: { type: Type.STRING },
            portionAdvice: { type: Type.STRING },
            healthWarnings: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as ScanResult;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    // Rethrow to be caught by the UI
    throw error;
  }
};