import { useState } from 'react';
import { Moon, Sun, Dumbbell } from 'lucide-react';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import UserForm from './components/UserForm';
import PlanDisplay from './components/PlanDisplay';
import MotivationQuote from './components/MotivationQuote';
import { generateFitnessPlan, FitnessPlan, UserProfile } from './services/geminiService';
import { supabase } from './lib/supabase';

function AppContent() {
  const { isDark, toggleTheme } = useTheme();
  const [currentProfile, setCurrentProfile] = useState<UserProfile | null>(null);
  const [currentPlan, setCurrentPlan] = useState<FitnessPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGeneratePlan = async (profile: UserProfile) => {
    setIsLoading(true);
    setCurrentProfile(profile);

    try {
      const plan = await generateFitnessPlan(profile);
      setCurrentPlan(plan);
    } catch (error) {
      console.error('Failed to generate plan:', error);
      alert('Failed to generate fitness plan. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSavePlan = async () => {
    if (!currentProfile || !currentPlan) return;

    try {
      const { data: profileData, error: profileError } = await supabase
        .from('user_profiles')
        .insert([currentProfile])
        .select()
        .maybeSingle();

      if (profileError) throw profileError;

      if (profileData) {
        const { error: planError } = await supabase
          .from('saved_plans')
          .insert([{
            profile_id: profileData.id,
            workout_plan: currentPlan.workout,
            diet_plan: currentPlan.diet,
            ai_tips: currentPlan.tips
          }]);

        if (planError) throw planError;

        alert('Plan saved successfully!');
      }
    } catch (error) {
      console.error('Failed to save plan:', error);
      alert('Failed to save plan. Please try again.');
    }
  };

  const handleRegenerate = () => {
    if (currentProfile) {
      handleGeneratePlan(currentProfile);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors duration-200">
      <header className="bg-white dark:bg-gray-800 shadow-md border-b-4 border-red-600">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-red-600 p-2 rounded-lg">
              <Dumbbell className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">FitAI Pro</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">AI-Powered Fitness & Diet Planner</p>
            </div>
          </div>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            aria-label="Toggle theme"
          >
            {isDark ? (
              <Sun className="w-6 h-6 text-yellow-500" />
            ) : (
              <Moon className="w-6 h-6 text-gray-700" />
            )}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <MotivationQuote />

        {!currentPlan ? (
          <UserForm onSubmit={handleGeneratePlan} isLoading={isLoading} />
        ) : (
          <PlanDisplay
            plan={currentPlan}
            profileName={currentProfile?.name || 'User'}
            onRegenerate={handleRegenerate}
            onSave={handleSavePlan}
          />
        )}
      </main>

      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-gray-600 dark:text-gray-400">
          <p className="text-sm">Powered by AI | Your personalized fitness journey starts here</p>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;
