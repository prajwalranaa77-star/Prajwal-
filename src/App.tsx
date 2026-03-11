/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { GoogleGenAI } from "@google/genai";
import { 
  User, 
  Briefcase, 
  Stethoscope, 
  Scale, 
  FlaskConical, 
  ShieldCheck, 
  Clapperboard, 
  GraduationCap, 
  Settings, 
  Plane, 
  ChevronRight, 
  Upload, 
  Loader2, 
  Image as ImageIcon,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const ROLES = [
  { id: 'doctor', label: 'Doctor', icon: Stethoscope, description: 'White coat, stethoscope, clinical setting' },
  { id: 'lawyer', label: 'Lawyer', icon: Scale, description: 'Formal suit, courtroom or law library' },
  { id: 'scientist', label: 'Scientist', icon: FlaskConical, description: 'Lab coat, laboratory equipment' },
  { id: 'businessman', label: 'Entrepreneur', icon: Briefcase, description: 'Modern office, sharp suit' },
  { id: 'army', label: 'Army Officer', icon: ShieldCheck, description: 'Military uniform, professional base' },
  { id: 'actor', label: 'Actor', icon: Clapperboard, description: 'Film studio or red carpet' },
  { id: 'teacher', label: 'Teacher', icon: GraduationCap, description: 'Classroom, academic setting' },
  { id: 'engineer', label: 'Engineer', icon: Settings, description: 'Hard hat, blueprints, construction site' },
  { id: 'pilot', label: 'Pilot', icon: Plane, description: 'Pilot uniform, cockpit or hangar' },
];

export default function App() {
  const [selectedRole, setSelectedRole] = useState(ROLES[0]);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [transformedImage, setTransformedImage] = useState<string | null>(null);
  const [isTransforming, setIsTransforming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setOriginalImage(reader.result as string);
        setTransformedImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: false
  } as any);

  const handleTransform = async () => {
    if (!originalImage) return;

    setIsTransforming(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      // Extract base64 data and mime type
      const base64Data = originalImage.split(',')[1];
      const mimeType = originalImage.split(';')[0].split(':')[1];

      const prompt = `Transform the person in this photo into a ${selectedRole.label}. 
      Guidelines:
      - Preserve the person's exact face, identity, and facial features.
      - Change clothing to match a professional ${selectedRole.label} (${selectedRole.description}).
      - Change the background to a realistic ${selectedRole.description}.
      - Maintain high visual quality, photorealistic style, and professional lighting.
      - Ensure the result looks like the same person in this new profession.
      - Do not distort the face or body.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: mimeType,
              },
            },
            {
              text: prompt,
            },
          ],
        },
      });

      let foundImage = false;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          const resultImageUrl = `data:image/png;base64,${part.inlineData.data}`;
          setTransformedImage(resultImageUrl);
          foundImage = true;
          break;
        }
      }

      if (!foundImage) {
        throw new Error("The AI didn't return an image. Please try again.");
      }
    } catch (err: any) {
      console.error("Transformation error:", err);
      setError(err.message || "Failed to transform image. Please check your API key or try a different photo.");
    } finally {
      setIsTransforming(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#1A1A1A] font-sans">
      {/* Header */}
      <header className="bg-white border-b border-black/5 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <Sparkles className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">PersonaMorph AI</h1>
          </div>
          <div className="text-sm text-black/50 font-medium">
            Professional Identity Transformation
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-[1fr_380px] gap-12">
          {/* Left Column: Editor */}
          <div className="space-y-8">
            <section>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-black/40 mb-4 flex items-center gap-2">
                <ImageIcon className="w-4 h-4" /> 1. Upload Portrait
              </h2>
              
              {!originalImage ? (
                <div 
                  {...getRootProps()} 
                  className={cn(
                    "aspect-video rounded-3xl border-2 border-dashed flex flex-col items-center justify-center transition-all cursor-pointer group",
                    isDragActive ? "border-black bg-black/5" : "border-black/10 bg-white hover:border-black/20"
                  )}
                >
                  <input {...getInputProps()} />
                  <div className="w-16 h-16 rounded-full bg-black/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Upload className="w-6 h-6 text-black/40" />
                  </div>
                  <p className="text-lg font-medium">Drop your photo here</p>
                  <p className="text-sm text-black/40 mt-1">or click to browse files</p>
                  <p className="text-xs text-black/30 mt-4">High-quality portraits work best</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-black/40 uppercase">Original</p>
                    <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-white shadow-sm border border-black/5 group">
                      <img 
                        src={originalImage} 
                        alt="Original" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <button 
                        onClick={() => setOriginalImage(null)}
                        className="absolute top-4 right-4 p-2 bg-white/90 backdrop-blur rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-medium text-black/40 uppercase">Transformed</p>
                    <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-white shadow-sm border border-black/5 flex items-center justify-center">
                      {isTransforming ? (
                        <div className="flex flex-col items-center gap-4 p-8 text-center">
                          <Loader2 className="w-10 h-10 animate-spin text-black/20" />
                          <div>
                            <p className="font-medium">Morphing Identity...</p>
                            <p className="text-xs text-black/40 mt-1">Applying {selectedRole.label} persona</p>
                          </div>
                        </div>
                      ) : transformedImage ? (
                        <img 
                          src={transformedImage} 
                          alt="Transformed" 
                          className="w-full h-full object-cover animate-in fade-in duration-700"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-3 text-black/20">
                          <Sparkles className="w-12 h-12" />
                          <p className="text-sm font-medium">Ready to transform</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </section>

            {error && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm flex items-start gap-3">
                <div className="mt-0.5">⚠️</div>
                <p>{error}</p>
              </div>
            )}

            {originalImage && !isTransforming && (
              <button
                onClick={handleTransform}
                disabled={isTransforming}
                className="w-full h-14 bg-black text-white rounded-2xl font-semibold text-lg flex items-center justify-center gap-2 hover:bg-black/90 transition-all active:scale-[0.98] shadow-lg shadow-black/10"
              >
                {transformedImage ? 'Re-transform' : 'Transform to ' + selectedRole.label}
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Right Column: Role Selection */}
          <div className="space-y-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-black/40 flex items-center gap-2">
              <User className="w-4 h-4" /> 2. Choose Persona
            </h2>
            
            <div className="grid gap-3">
              {ROLES.map((role) => {
                const Icon = role.icon;
                const isSelected = selectedRole.id === role.id;
                
                return (
                  <button
                    key={role.id}
                    onClick={() => setSelectedRole(role)}
                    className={cn(
                      "flex items-center gap-4 p-4 rounded-2xl border transition-all text-left group",
                      isSelected 
                        ? "bg-white border-black shadow-md" 
                        : "bg-white/50 border-black/5 hover:bg-white hover:border-black/10"
                    )}
                  >
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
                      isSelected ? "bg-black text-white" : "bg-black/5 text-black/40 group-hover:bg-black/10"
                    )}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <p className={cn("font-semibold", isSelected ? "text-black" : "text-black/60")}>
                        {role.label}
                      </p>
                      <p className="text-xs text-black/40 line-clamp-1">
                        {role.description}
                      </p>
                    </div>
                    {isSelected && (
                      <div className="w-2 h-2 rounded-full bg-black" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="p-6 bg-black/5 rounded-3xl space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-widest text-black/30">Pro Tips</h3>
              <ul className="text-xs text-black/50 space-y-2">
                <li className="flex gap-2">
                  <span className="text-black/20">•</span>
                  Use clear, front-facing portraits for best results.
                </li>
                <li className="flex gap-2">
                  <span className="text-black/20">•</span>
                  Avoid busy backgrounds or multiple people.
                </li>
                <li className="flex gap-2">
                  <span className="text-black/20">•</span>
                  Good lighting on the face helps the AI preserve identity.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-6 py-12 border-t border-black/5 mt-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 opacity-30">
            <Sparkles className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-widest">PersonaMorph AI</span>
          </div>
          <p className="text-xs text-black/30">
            Powered by Gemini 2.5 Flash Image • Photorealistic Identity Transformation
          </p>
        </div>
      </footer>
    </div>
  );
}
