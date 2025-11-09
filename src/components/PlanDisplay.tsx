import { useState } from 'react';
import { FitnessPlan } from '../services/geminiService';
import { Dumbbell, Utensils, Volume2, VolumeX, Download, RotateCcw, Save, Image as ImageIcon } from 'lucide-react';
import { speakText, stopSpeaking } from '../services/ttsService';
import { generatePDF } from '../services/pdfService';
import { generateImage } from '../services/geminiService';

interface PlanDisplayProps {
  plan: FitnessPlan;
  profileName: string;
  onRegenerate: () => void;
  onSave: () => void;
}

export default function PlanDisplay({ plan, profileName, onRegenerate, onSave }: PlanDisplayProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [loadingImage, setLoadingImage] = useState(false);

  const handleSpeak = (section: 'workout' | 'diet') => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    let text = '';
    if (section === 'workout') {
      text = 'Your Workout Plan. ';
      plan.workout.forEach(day => {
        text += `${day.day}. `;
        day.exercises.forEach(ex => {
          text += `${ex.name}, ${ex.sets} sets of ${ex.reps} reps, rest ${ex.rest}. `;
        });
      });
    } else {
      text = 'Your Diet Plan. ';
      plan.diet.forEach(meal => {
        text += `${meal.meal} at ${meal.time}. `;
        text += meal.items.join(', ') + '. ';
        text += `${meal.calories}. `;
      });
    }

    speakText(text);
    setIsSpeaking(true);

    setTimeout(() => setIsSpeaking(false), 100);
  };

  const handleImageClick = async (prompt: string) => {
    setLoadingImage(true);
    try {
      const imageUrl = await generateImage(prompt);
      setSelectedImage(imageUrl);
    } catch (error) {
      console.error('Failed to generate image:', error);
      alert('Failed to generate image. Please try again.');
    } finally {
      setLoadingImage(false);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap gap-3 justify-center">
        <button
          onClick={() => generatePDF(plan, profileName)}
          className="bg-gray-700 hover:bg-gray-800 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Download className="w-4 h-4" />
          Export PDF
        </button>

        <button
          onClick={onSave}
          className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Save className="w-4 h-4" />
          Save Plan
        </button>

        <button
          onClick={onRegenerate}
          className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Regenerate Plan
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border-l-4 border-red-600">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Dumbbell className="w-6 h-6 text-red-600" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Your Workout Plan</h2>
          </div>
          <button
            onClick={() => handleSpeak('workout')}
            className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition-colors"
            title="Read workout plan aloud"
          >
            {isSpeaking ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plan.workout.map((day, idx) => (
            <div key={idx} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
              <h3 className="font-bold text-lg text-red-600 mb-3">{day.day}</h3>
              <div className="space-y-3">
                {day.exercises.map((exercise, exIdx) => (
                  <div
                    key={exIdx}
                    className="bg-white dark:bg-gray-800 p-3 rounded border border-gray-200 dark:border-gray-600 cursor-pointer hover:border-red-500 transition-colors"
                    onClick={() => handleImageClick(exercise.name)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900 dark:text-white">{exercise.name}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                          {exercise.sets} sets × {exercise.reps}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Rest: {exercise.rest}</p>
                      </div>
                      <ImageIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border-l-4 border-red-600">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Utensils className="w-6 h-6 text-red-600" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Your Diet Plan</h2>
          </div>
          <button
            onClick={() => handleSpeak('diet')}
            className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition-colors"
            title="Read diet plan aloud"
          >
            {isSpeaking ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {plan.diet.map((meal, idx) => (
            <div key={idx} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-lg text-red-600">{meal.meal}</h3>
                <span className="text-sm text-gray-600 dark:text-gray-400">{meal.time}</span>
              </div>
              <div className="space-y-2">
                {meal.items.map((item, itemIdx) => (
                  <div
                    key={itemIdx}
                    className="bg-white dark:bg-gray-800 p-2 rounded border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 cursor-pointer hover:border-red-500 transition-colors flex items-center justify-between"
                    onClick={() => handleImageClick(item)}
                  >
                    <span>• {item}</span>
                    <ImageIcon className="w-4 h-4 text-gray-400" />
                  </div>
                ))}
                <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 italic mt-2">
                  {meal.calories}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-r from-red-50 to-orange-50 dark:from-gray-800 dark:to-gray-700 rounded-lg shadow-lg p-6 border-l-4 border-red-600">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Tips & Motivation</h2>
        <div className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
          {plan.tips}
        </div>
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-4xl max-h-full">
            <img
              src={selectedImage}
              alt="Exercise or meal"
              className="max-w-full max-h-[90vh] rounded-lg"
            />
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 bg-red-600 text-white p-2 rounded-full hover:bg-red-700"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {loadingImage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg flex items-center gap-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
            <span className="text-gray-900 dark:text-white font-semibold">Generating image...</span>
          </div>
        </div>
      )}
    </div>
  );
}
