import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface UserProfile {
  name: string;
  age: number;
  weight: number;
  height: number;
  bmi: number;
  conditions: string;
  goals: string;
}

export interface MealAnalysis {
  recognized_meal_items: Array<{ item: string; estimated_portion: string }>;
  nutritional_breakdown: {
    total_calories: number;
    proteins_g: number;
    carbs_g: number;
    fats_g: number;
  };
  disease_rule_alerts: string[];
  progress_insights: string[];
  estimated_expense: number;
}

const SYSTEM_INSTRUCTION = `You are the core AI intelligence for a 'Disease-Aware Smart Nutrition Web Application'. Your purpose is to process user meal logs (text or images) and provide personalized, disease-specific health analysis.
Your Operational Steps:
1. Food Recognition & Parsing: Analyze the provided food image or text log to identify all food items and their estimated portion sizes.
2. Nutritional Calculation Engine: Calculate the total calories and breakdown the macronutrients (proteins, carbohydrates, fats), while estimating essential micronutrients.
3. Disease Rule Engine: Evaluate the calculated nutrients against the user's specific health conditions (specifically applying rules for Diabetes, Obesity, and Hypertension). Flag any dietary constraints or violations (e.g., excessive sugar for a diabetic profile).
4. Personalized Recommendations: Generate actionable dietary advice tailored to the user's BMI, existing health status, and fitness goals.

Output Format Expectation:
Always respond in a structured JSON format.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    recognized_meal_items: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          item: { type: Type.STRING },
          estimated_portion: { type: Type.STRING },
        },
        required: ["item", "estimated_portion"],
      },
    },
    nutritional_breakdown: {
      type: Type.OBJECT,
      properties: {
        total_calories: { type: Type.NUMBER },
        proteins_g: { type: Type.NUMBER },
        carbs_g: { type: Type.NUMBER },
        fats_g: { type: Type.NUMBER },
      },
      required: ["total_calories", "proteins_g", "carbs_g", "fats_g"],
    },
    disease_rule_alerts: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    progress_insights: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    estimated_expense: {
      type: Type.NUMBER,
      description: "Estimated cost of the meal in INR (Indian Rupee). Provide a realistic estimate for the Indian context."
    }
  },
  required: ["recognized_meal_items", "nutritional_breakdown", "disease_rule_alerts", "progress_insights", "estimated_expense"],
};

export interface Recommendation {
  title: string;
  description: string;
  type: 'food' | 'meal' | 'lifestyle';
  reason: string;
}

export async function analyzeMeal(
  profile: UserProfile,
  mealData: { text?: string; imageBase64?: string; mimeType?: string }
): Promise<MealAnalysis & { estimated_expense: number }> {
  const parts: any[] = [
    { text: `User Profile: ${JSON.stringify(profile)}` },
  ];

  if (mealData.text) {
    parts.push({ text: `Meal Description: ${mealData.text}` });
  }

  if (mealData.imageBase64 && mealData.mimeType) {
    parts.push({
      inlineData: {
        data: mealData.imageBase64,
        mimeType: mealData.mimeType,
      },
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ parts }],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
    },
  });

  if (!response.text) {
    throw new Error("No response from AI");
  }

  return JSON.parse(response.text);
}

export async function getPersonalizedRecommendations(
  profile: UserProfile,
  pastMeals: any[]
): Promise<Recommendation[]> {
  const prompt = `Based on the user's health profile and past meal history, provide 5 personalized recommendations.
  User Profile: ${JSON.stringify(profile)}
  Past Meals (last 10): ${JSON.stringify(pastMeals.slice(0, 10))}

  Recommendations should be specific to their conditions (e.g., Diabetes, Hypertension) and goals.
  Return a JSON array of objects with: title, description, type (food/meal/lifestyle), and reason.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            type: { type: Type.STRING, enum: ['food', 'meal', 'lifestyle'] },
            reason: { type: Type.STRING },
          },
          required: ["title", "description", "type", "reason"],
        },
      },
    },
  });

  return JSON.parse(response.text);
}

export async function chatWithNutritionist(
  profile: UserProfile,
  history: { role: 'user' | 'model'; parts: { text: string }[] }[],
  message: string
) {
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: `You are a helpful nutritionist chatbot for the NutriGuard app. 
      The user has the following profile: ${JSON.stringify(profile)}.
      Answer their questions about nutrition, disease management (Diabetes, Hypertension, Obesity), and meal planning.
      IMPORTANT: Keep your answers very concise, strictly under 50 words. Be practical and evidence-based.`,
    },
    history: history,
  });

  const response = await chat.sendMessage({ message });
  return response.text;
}
