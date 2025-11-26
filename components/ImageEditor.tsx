import React, { useState, useRef } from 'react';
import { editImageWithPrompt } from '../services/geminiService';
import { Upload, Sparkles, Image as ImageIcon, Loader2, Download } from 'lucide-react';
import { arrayBufferToBase64 } from '../services/audioUtils';

const ImageEditor: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [prompt, setPrompt] = useState('');
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setOriginalImage(event.target.result as string);
          setMimeType(file.type);
          setResultImage(null); // Reset result on new upload
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!originalImage || !prompt || loading) return;

    setLoading(true);
    try {
      // Extract base64 data (remove "data:image/xyz;base64," prefix)
      const base64Data = originalImage.split(',')[1];
      
      const response = await editImageWithPrompt(base64Data, prompt, mimeType);
      
      // Parse output
      const parts = response.candidates?.[0]?.content?.parts;
      if (parts) {
        for (const part of parts) {
          if (part.inlineData) {
            const newBase64 = part.inlineData.data;
            const newImageSrc = `data:image/png;base64,${newBase64}`;
            setResultImage(newImageSrc);
            break;
          }
        }
      }
    } catch (error) {
      console.error("Editing failed", error);
      alert("Failed to process image. Please try a different prompt.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-stone-50 overflow-y-auto">
      <div className="p-6 max-w-4xl mx-auto w-full">
        
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-stone-900 mb-2">Travel Photo Studio</h1>
          <p className="text-stone-600">Enhance your memories with Gemini 2.5 Flash Image</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Source Panel */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-200 flex flex-col items-center">
            <h3 className="font-semibold text-stone-700 mb-4 flex items-center gap-2">
              <ImageIcon size={18}/> Original
            </h3>
            
            <div 
              className="w-full aspect-square bg-stone-100 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-dashed border-stone-300 relative cursor-pointer hover:bg-stone-50 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              {originalImage ? (
                <img src={originalImage} alt="Original" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center p-4">
                  <Upload className="mx-auto text-stone-400 mb-2" />
                  <span className="text-sm text-stone-500">Click to upload photo</span>
                </div>
              )}
              <input 
                type="file" 
                ref={fileInputRef}
                className="hidden" 
                accept="image/*"
                onChange={handleFileUpload}
              />
            </div>

            <div className="w-full mt-6">
              <label className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2 block">Magic Prompt</label>
              <textarea 
                className="w-full p-3 rounded-xl bg-stone-50 border border-stone-200 text-sm outline-none focus:border-green-500 transition-colors resize-none"
                rows={3}
                placeholder="E.g., 'Add a retro filter', 'Make it sunny', 'Remove the person in background'"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
              <button 
                onClick={handleGenerate}
                disabled={!originalImage || !prompt || loading}
                className="w-full mt-4 bg-stone-900 text-white py-3 rounded-xl font-medium hover:bg-stone-800 disabled:opacity-50 flex items-center justify-center gap-2 transition-all"
              >
                {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
                {loading ? 'Processing...' : 'Generate Magic'}
              </button>
            </div>
          </div>

          {/* Result Panel */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-200 flex flex-col items-center">
             <h3 className="font-semibold text-stone-700 mb-4 flex items-center gap-2">
              <Sparkles size={18} className="text-yellow-500"/> Result
            </h3>
            
            <div className="w-full aspect-square bg-stone-900 rounded-2xl flex items-center justify-center overflow-hidden relative">
              {loading ? (
                <div className="text-white/50 text-sm animate-pulse">Designing...</div>
              ) : resultImage ? (
                <img src={resultImage} alt="Result" className="w-full h-full object-cover" />
              ) : (
                <div className="text-stone-700 text-sm">Output will appear here</div>
              )}
            </div>

            {resultImage && (
              <a 
                href={resultImage} 
                download="ethiopia-magic.png"
                className="w-full mt-6 border border-stone-200 text-stone-700 py-3 rounded-xl font-medium hover:bg-stone-50 flex items-center justify-center gap-2 transition-all"
              >
                <Download size={18} /> Download
              </a>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default ImageEditor;