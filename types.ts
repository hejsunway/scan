export enum Gender {
  Male = 'Male',
  Female = 'Female',
  Other = 'Other',
}

export enum Goal {
  LoseWeight = 'Lose Weight',
  Maintain = 'Maintain',
  GainMuscle = 'Gain Muscle',
}

export enum MealType {
  Breakfast = 'Breakfast',
  Lunch = 'Lunch',
  Dinner = 'Dinner',
  Snack = 'Snack',
}

export enum AnalysisStatus {
  Idle = 'idle',
  Recording = 'recording',
  Processing = 'processing',
  Complete = 'complete',
  Error = 'error',
}

export interface UserProfile {
  name: string;
  age: number;
  gender: Gender;
  height: number; // cm
  weight: number; // kg
  goal: Goal;
  allergies: string;
  dietaryRestrictions: string; // e.g., Vegan, Keto
}

export interface MacroNutrients {
  protein: number;
  carbs: number;
  fats: number;
}

export interface ScanResult {
  foodName: string;
  calories: number;
  macros: MacroNutrients;
  suitabilityScore: number; // 0-100
  recommendation: 'Recommended' | 'Moderate' | 'Avoid';
  reasoning: string;
  portionAdvice: string;
  healthWarnings: string[];
}
