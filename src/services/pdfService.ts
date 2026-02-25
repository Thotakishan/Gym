// [AgenticWebIDE] NewFeature: Add empty.md files 
import { FitnessPlan } from './geminiService';

export function generatePDF(plan: FitnessPlan, profileName: string): void {
  const printWindow = window.open('', '', 'width=800,height=600');

  if (!printWindow) {
    alert('Please allow popups to export PDF');
    return;
  }

  const workoutHTML = plan.workout.map(day => `
    <div style="margin-bottom: 20px;">
      <h3 style="color: #dc2626; margin-bottom: 10px;">${day.day}</h3>
      ${day.exercises.map(ex => `
        <div style="margin-left: 20px; margin-bottom: 8px;">
          <strong>${ex.name}</strong> - ${ex.sets} sets × ${ex.reps} reps (Rest: ${ex.rest})
        </div>
      `).join('')}
    </div>
  `).join('');

  const dietHTML = plan.diet.map(meal => `
    <div style="margin-bottom: 20px;">
      <h3 style="color: #dc2626; margin-bottom: 10px;">${meal.meal} (${meal.time})</h3>
      <div style="margin-left: 20px;">
        ${meal.items.map(item => `<div>• ${item}</div>`).join('')}
        <div style="margin-top: 5px; font-style: italic;">${meal.calories}</div>
      </div>
    </div>
  `).join('');

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Fitness Plan - ${profileName}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          padding: 40px;
          color: #333;
        }
        h1 {
          color: #dc2626;
          border-bottom: 3px solid #dc2626;
          padding-bottom: 10px;
        }
        h2 {
          color: #991b1b;
          margin-top: 30px;
        }
      </style>
    </head>
    <body>
      <h1>Personalized Fitness Plan for ${profileName}</h1>

      <h2>Workout Plan</h2>
      ${workoutHTML}

      <h2>Diet Plan</h2>
      ${dietHTML}

      <h2>Tips & Motivation</h2>
      <div style="white-space: pre-wrap;">${plan.tips}</div>
    </body>
    </html>
  `);

  printWindow.document.close();

  setTimeout(() => {
    printWindow.print();
  }, 250);
}
