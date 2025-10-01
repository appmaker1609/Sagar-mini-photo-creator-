import React, { useState, useCallback } from 'react';
import { Section, ImageFile, GalleryItem, AspectRatio } from '../types';
import { fileToBase64 } from '../utils/fileUtils';
import { generateSmartImage } from '../services/geminiService';
import useSpeechToText from '../hooks/useSpeechToText';
import ImageUpload from './ImageUpload';
import LoadingSpinner from './LoadingSpinner';

interface SmartCreatorProps {
    onImageGenerated: (item: GalleryItem) => void;
    showAlert: (message: string) => void;
}

const SmartCreator: React.FC<SmartCreatorProps> = ({ onImageGenerated, showAlert }) => {
    const [prompt, setPrompt] = useState('');
    const [referenceFile, setReferenceFile] = useState<ImageFile | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);

    const handlePromptChange = useCallback((newTranscript: string) => {
        setPrompt(current => current + ' ' + newTranscript);
    }, []);

    const { isRecording, startListening, stopListening, lang, setLang } = useSpeechToText({ onTranscriptChange: handlePromptChange });

    const handleFileSelect = async (file: File) => {
        if (file) {
            const base64 = await fileToBase64(file);
            setReferenceFile({
                file,
                previewUrl: URL.createObjectURL(file),
                base64,
            });
        }
    };

    const clearReferenceImage = (event: React.MouseEvent) => {
        event.stopPropagation();
        setReferenceFile(null);
    };

    const addStyleToPrompt = (style: string) => {
        if (!prompt.toLowerCase().includes(style.toLowerCase())) {
            setPrompt(p => `${p}, ${style}`.trim());
        }
    };
    
    const handleGenerate = async () => {
        if (!prompt.trim()) {
            showAlert('Please describe the image you want to create.');
            return;
        }

        setIsLoading(true);
        setGeneratedImage(null);

        try {
            const resultUrl = await generateSmartImage(
                prompt,
                '1:1', // Defaulting to 1:1 for smart creator for now
                referenceFile ? { base64: referenceFile.base64, mimeType: referenceFile.file.type } : undefined
            );

            setGeneratedImage(resultUrl);
            onImageGenerated({
                id: Date.now().toString(),
                url: resultUrl,
                prompt: prompt,
                timestamp: Date.now(),
                source: Section.SmartCreator,
            });
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            showAlert(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const quickStyles = [
        { label: 'Photorealistic', emoji: '📸', style: 'photorealistic, high detail, professional photography' },
        { label: 'Artistic', emoji: '🎨', style: 'artistic style, creative, beautiful art' },
        { label: 'Cartoon', emoji: '🦸', style: 'cartoon style, animated, colorful' },
        { label: 'Vintage', emoji: '📷', style: 'vintage style, retro, classic photography' }
    ];

    return (
        <div className="container mx-auto px-4">
            <div className="text-center mb-10">
                <h1 className="text-4xl md:text-6xl font-bold neon-text mb-4">Smart Sagar mini Photo Creator</h1>
                <p className="text-lg text-gray-300 max-w-2xl mx-auto">Create stunning images with just text descriptions using advanced AI.</p>
            </div>
            
            <div className="max-w-4xl mx-auto">
                <div className="glass rounded-xl p-6 neon-border mb-8">
                    <h3 className="text-xl font-semibold mb-4 text-center text-cyan-400">💭 Describe Your Image</h3>
                    <textarea 
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., 'A beautiful sunset over mountains with a lake in the foreground'"
                        className="w-full p-4 text-base bg-gray-800 border-2 border-cyan-400 rounded-lg text-white placeholder-gray-400 focus:border-pink-400 focus:outline-none transition-colors min-h-[120px] resize-none"
                    ></textarea>
                    <div className="flex justify-between items-center mt-4">
                        <div className="flex space-x-2 items-center">
                            <button onClick={isRecording ? stopListening : startListening} className={`px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg text-white font-semibold transition-colors ${isRecording ? 'recording' : ''}`}>
                                {isRecording ? '🔴 Stop' : '🎤 Voice Input'}
                            </button>
                            <select value={lang} onChange={e => setLang(e.target.value)} className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white">
                                <option value="en-US">English</option>
                                <option value="hi-IN">Hindi</option>
                                <option value="ne-NP">Nepali</option>
                            </select>
                        </div>
                    </div>
                </div>

                <ImageUpload 
                    title="Reference Image (Optional)" 
                    emoji="🖼️" 
                    onFileChange={handleFileSelect} 
                    accentColor="orange"
                    onClear={referenceFile ? clearReferenceImage : undefined}
                />
                
                 <div className="glass rounded-xl p-6 neon-border mb-8 mt-8">
                    <h3 className="text-xl font-semibold mb-4 text-center text-purple-400">🎨 Quick Styles</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {quickStyles.map(({ label, emoji, style }) => (
                             <button key={label} onClick={() => addStyleToPrompt(style)} className="p-3 bg-gray-700 hover:bg-gray-600 rounded-lg text-center transition-colors">
                                <div className="text-2xl mb-1">{emoji}</div>
                                <div className="text-sm">{label}</div>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="text-center mb-8">
                    <button onClick={handleGenerate} disabled={isLoading} className="px-8 py-4 text-xl neon-button rounded-xl text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed">
                       {isLoading ? 'Creating...' : '✨ Create Smart Image'}
                    </button>
                </div>

                {(isLoading || generatedImage) && (
                    <div className="glass rounded-xl p-6 neon-border">
                        <h3 className="text-2xl font-semibold mb-6 text-center text-cyan-400">🎯 Your Created Image</h3>
                        {isLoading ? (
                            <div className="text-center py-12">
                                <LoadingSpinner />
                                <p className="text-lg text-gray-300 mt-4">Creating your image...</p>
                            </div>
                        ) : (
                            generatedImage && (
                                <div className="text-center">
                                    <div className="bg-gray-800 rounded-lg p-4 mb-6">
                                        <img src={generatedImage} alt="Smart generated" className="max-w-full max-h-96 object-contain rounded-lg mx-auto" />
                                    </div>
                                    <a href={generatedImage} download={`sagar-smart-creation-${Date.now()}.png`} className="inline-block px-6 py-3 neon-button rounded-lg text-white font-semibold">
                                        💾 Download Image
                                    </a>
                                </div>
                            )
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SmartCreator;
