import React, { useRef, useState } from 'react';
import { Camera, Upload, X } from 'lucide-react';
import { FoodEntry, NutritionGoals } from '../types';

interface AnalysisResult {
  name: string;
  items: string[];
  servingSize: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodium: number;
  confidence: 'high' | 'medium' | 'low';
  notes: string;
}

interface Props {
  onAddMeal: (entry: FoodEntry) => void;
}

const resizeImage = (file: File): Promise<{ base64: string; mimeType: string }> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read the image.'));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error('Unable to process the image.'));
      image.onload = () => {
        const maxSize = 1600;
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        const context = canvas.getContext('2d');
        if (!context) return reject(new Error('Image processing is unavailable in this browser.'));
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const mimeType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(mimeType, 0.82);
        resolve({ base64: dataUrl.split(',')[1], mimeType });
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });

export default function FoodPhotoAnalyzer({ onAddMeal }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [mealType, setMealType] = useState<FoodEntry['mealType']>('lunch');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file.');
      return;
    }

    setError('');
    setAnalysis(null);
    setPreview(URL.createObjectURL(file));
    setLoading(true);

    try {
      const resized = await resizeImage(file);
      const response = await fetch('/api/analyze-food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resized)
      });
      const rawResponse = await response.text();
      let data: any = null;
      try {
        data = rawResponse ? JSON.parse(rawResponse) : null;
      } catch {
        throw new Error('The analysis service returned an invalid response. Please redeploy and try again.');
      }
      if (!response.ok) throw new Error(data?.error || 'Unable to analyze this meal.');
      if (!data) throw new Error('Unable to analyze this meal.');
      setAnalysis(data);
    } catch (err: any) {
      setError(err.message || 'Unable to analyze this meal.');
    } finally {
      setLoading(false);
    }
  };

  const clearPhoto = () => {
    setPreview(null);
    setAnalysis(null);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const addToTracker = () => {
    if (!analysis) return;

    const estimatedNutrition: NutritionGoals = {
      calories: Number(analysis.calories) || 0,
      protein: Number(analysis.protein) || 0,
      carbs: Number(analysis.carbs) || 0,
      fat: Number(analysis.fat) || 0,
      fiber: Number(analysis.fiber) || 0,
      sugar: Number(analysis.sugar) || 0,
      sodium: Number(analysis.sodium) || 0
    };

    onAddMeal({
      foodId: `photo-${Date.now()}`,
      foodName: analysis.name,
      servingSize: analysis.servingSize,
      multiplier: 1,
      mealType,
      timestamp: new Date().toISOString(),
      estimatedNutrition
    });
    clearPhoto();
  };

  return (
    <section className="bg-white rounded-2xl border border-gray-100 shadow-xl p-6 md:p-8 mb-8">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-purple-600 mb-2">AI meal scan</p>
          <h2 className="text-2xl font-bold text-gray-900">Analyse food from a photo</h2>
          <p className="text-gray-600 mt-2">Upload or capture a clear meal photo for an estimated nutrition breakdown.</p>
        </div>
        <Camera className="w-8 h-8 text-purple-500 hidden sm:block" />
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        className="hidden"
        onChange={(event) => handleFile(event.target.files?.[0])}
      />

      {!preview ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full min-h-44 border-2 border-dashed border-purple-300 bg-purple-50/50 rounded-xl flex flex-col items-center justify-center text-purple-700 hover:bg-purple-50 transition"
        >
          <Upload className="w-8 h-8 mb-3" />
          <span className="font-semibold">Upload or take a food photo</span>
          <span className="text-sm text-gray-500 mt-1">JPG, PNG or WebP</span>
        </button>
      ) : (
        <div className="grid md:grid-cols-[240px_1fr] gap-6">
          <div className="relative">
            <img src={preview} alt="Uploaded meal" className="w-full h-56 md:h-full object-cover rounded-xl" />
            <button type="button" onClick={clearPhoto} className="absolute top-3 right-3 p-2 bg-white rounded-full shadow" aria-label="Remove photo">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div>
            {loading && (
              <div className="h-full min-h-44 flex flex-col items-center justify-center text-gray-600">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600 mb-3" />
                Analysing your meal...
              </div>
            )}

            {analysis && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{analysis.name}</h3>
                    <p className="text-sm text-gray-500">{analysis.servingSize} • {analysis.confidence} confidence</p>
                  </div>
                  <select value={mealType} onChange={(event) => setMealType(event.target.value as FoodEntry['mealType'])} className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snacks">Snacks</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                  {[
                    ['Calories', `${analysis.calories} kcal`],
                    ['Protein', `${analysis.protein} g`],
                    ['Carbs', `${analysis.carbs} g`],
                    ['Fat', `${analysis.fat} g`],
                    ['Fiber', `${analysis.fiber} g`],
                    ['Sugar', `${analysis.sugar} g`],
                    ['Sodium', `${analysis.sodium} mg`]
                  ].map(([label, value]) => (
                    <div key={label} className="bg-gray-50 rounded-lg p-3">
                      <div className="text-xs text-gray-500">{label}</div>
                      <div className="font-bold text-gray-900">{value}</div>
                    </div>
                  ))}
                </div>

                {analysis.items?.length > 0 && (
                  <p className="text-sm text-gray-600 mb-3"><span className="font-semibold">Detected:</span> {analysis.items.join(', ')}</p>
                )}
                {analysis.notes && <p className="text-xs text-gray-500 mb-4">{analysis.notes}</p>}

                <button type="button" onClick={addToTracker} className="w-full sm:w-auto px-5 py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700">
                  Add to {mealType} tracker
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {error && <div className="mt-4 text-red-600 text-sm font-medium">{error}</div>}
    </section>
  );
}
