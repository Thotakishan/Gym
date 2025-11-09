import { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { generateMotivationQuote } from '../services/geminiService';

export default function MotivationQuote() {
  const [quote, setQuote] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQuote();
  }, []);

  const loadQuote = async () => {
    setLoading(true);
    try {
      const newQuote = await generateMotivationQuote();
      setQuote(newQuote);
    } catch (error) {
      console.error('Failed to generate quote:', error);
      setQuote('Your only limit is you. Push harder today!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-r from-red-600 to-orange-600 rounded-lg shadow-lg p-6 text-white">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-5 h-5" />
        <h3 className="font-bold text-lg">Daily Motivation</h3>
      </div>
      {loading ? (
        <div className="flex items-center gap-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
          <span className="text-sm">Loading inspiration...</span>
        </div>
      ) : (
        <p className="text-lg italic font-medium leading-relaxed">{quote}</p>
      )}
    </div>
  );
}
