// [AgenticWebIDE] NewFeature: Add empty.md files 
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

export interface UserProfile {
  name: string;
  age: number;
  gender: string;
  height: number;
  weight: number;
  fitness_goal: string;
  fitness_level: string;
  workout_location: string;
  dietary_preference: string;
  medical_history?: string;
  stress_level?: string;
}

export interface WorkoutPlan {
  day: string;
  exercises: {
    name: string;
    sets: number;
    reps: string;
    rest: string;
  }[];
}

export interface DietPlan {
  meal: string;
  time: string;
  items: string[];
  calories: string;
}

export interface FitnessPlan {
  workout: WorkoutPlan[];
  diet: DietPlan[];
  tips: string;
}

export async function generateFitnessPlan(profile: UserProfile): Promise<FitnessPlan> {
  const prompt = `Generate a highly personalized fitness and diet plan based on the following user profile:

Name: ${profile.name}
Age: ${profile.age}
Gender: ${profile.gender}
Height: ${profile.height} cm
Weight: ${profile.weight} kg
Fitness Goal: ${profile.fitness_goal}
Fitness Level: ${profile.fitness_level}
Workout Location: ${profile.workout_location}
Dietary Preference: ${profile.dietary_preference}
${profile.medical_history ? `Medical History: ${profile.medical_history}` : ''}
${profile.stress_level ? `Stress Level: ${profile.stress_level}` : ''}

Please provide a detailed 7-day workout and diet plan in the following JSON format:

{
  "workout": [
    {
      "day": "Monday",
      "exercises": [
        {
          "name": "Exercise Name",
          "sets": 3,
          "reps": "12-15",
          "rest": "60 seconds"
        }
      ]
    }
  ],
  "diet": [
    {
      "meal": "Breakfast",
      "time": "7:00 AM",
      "items": ["Food item 1", "Food item 2"],
      "calories": "400-500 kcal"
    }
  ],
  "tips": "Provide 3-5 motivational tips, lifestyle advice, and posture reminders specific to this user's goals and fitness level."
}

Make the plan specific to the ${profile.workout_location} location and ${profile.dietary_preference} preference. Only return valid JSON without any markdown formatting or additional text.`;

  const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [{
        parts: [{
          text: prompt
        }]
      }]
    })
  });

  if (!response.ok) {
    throw new Error('Failed to generate fitness plan');
  }

  const data = await response.json();
  const generatedText = data.candidates[0].content.parts[0].text;

  const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Invalid response format from AI');
  }

  return JSON.parse(jsonMatch[0]);
}

export async function generateMotivationQuote(): Promise<string> {
  const prompt = 'Generate a single powerful, motivational fitness quote (under 150 characters) that inspires action and determination. Only return the quote text without quotes or attribution.';

  const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [{
        parts: [{
          text: prompt
        }]
      }]
    })
  });

  if (!response.ok) {
    throw new Error('Failed to generate motivation quote');
  }

  const data = await response.json();
  return data.candidates[0].content.parts[0].text.trim();
}

export async function generateImage(prompt: string): Promise<string> {
  const imagePrompt = `Generate a realistic, high-quality image of: ${prompt}. Professional photography style, clear and detailed.`;

  const response = await fetch('https://image.pollinations.ai/prompt/' + encodeURIComponent(imagePrompt), {
    method: 'GET'
  });

  return response.url;
}
