/*
  # Fitness Planner Database Schema

  ## Overview
  Creates tables for storing user fitness profiles and their generated workout/diet plans.

  ## New Tables
  
  ### `user_profiles`
  - `id` (uuid, primary key) - Unique identifier for each profile
  - `name` (text) - User's name
  - `age` (integer) - User's age
  - `gender` (text) - User's gender
  - `height` (decimal) - Height in cm
  - `weight` (decimal) - Weight in kg
  - `fitness_goal` (text) - Weight Loss, Muscle Gain, etc.
  - `fitness_level` (text) - Beginner, Intermediate, Advanced
  - `workout_location` (text) - Home, Gym, Outdoor
  - `dietary_preference` (text) - Veg, Non-Veg, Vegan, Keto
  - `medical_history` (text, nullable) - Optional medical history
  - `stress_level` (text, nullable) - Optional stress level
  - `created_at` (timestamptz) - Creation timestamp

  ### `saved_plans`
  - `id` (uuid, primary key) - Unique identifier for each plan
  - `profile_id` (uuid, foreign key) - References user_profiles
  - `workout_plan` (jsonb) - Structured workout plan data
  - `diet_plan` (jsonb) - Structured diet plan data
  - `ai_tips` (text) - AI-generated tips and motivation
  - `created_at` (timestamptz) - Creation timestamp

  ## Security
  - Enable RLS on both tables
  - Public access for reading and writing (no auth required as per template)
*/

CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  age integer NOT NULL,
  gender text NOT NULL,
  height decimal NOT NULL,
  weight decimal NOT NULL,
  fitness_goal text NOT NULL,
  fitness_level text NOT NULL,
  workout_location text NOT NULL,
  dietary_preference text NOT NULL,
  medical_history text,
  stress_level text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS saved_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES user_profiles(id) ON DELETE CASCADE,
  workout_plan jsonb NOT NULL,
  diet_plan jsonb NOT NULL,
  ai_tips text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to profiles"
  ON user_profiles FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert to profiles"
  ON user_profiles FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to profiles"
  ON user_profiles FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to profiles"
  ON user_profiles FOR DELETE
  USING (true);

CREATE POLICY "Allow public read access to plans"
  ON saved_plans FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert to plans"
  ON saved_plans FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to plans"
  ON saved_plans FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to plans"
  ON saved_plans FOR DELETE
  USING (true);