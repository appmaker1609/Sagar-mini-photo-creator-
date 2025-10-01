import React, { useState, useCallback } from 'react';
import { Section, ImageFile, GalleryItem, AspectRatio } from '../types';
import { fileToBase64 } from '../utils/fileUtils';
import { generateProductShoot } from '../services/geminiService';
import useSpeechToText from '../hooks/useSpeechToText';
import ImageUpload from './ImageUpload';
import LoadingSpinner from './LoadingSpinner';

interface AiStudioProps {
    onImageGenerated: (item: GalleryItem) => void;
    showAlert: (message: string) => void;
}

const AiStudio: React.FC<AiStudioProps> = ({ onImageGenerated, showAlert }) => {
    const [modelFile, setModelFile] = useState<ImageFile | null>(null);
    const [productFile, setProductFile] = useState<ImageFile | null>(null);
    const [prompt, setPrompt] = useState('');
    const [activeStyle, setActiveStyle] = useState<string>('professional');
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
    
    const [isLoading, setIsLoading] = useState(false);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);

    const handlePromptChange = useCallback((newTranscript: string) => {
        setPrompt(current => current + ' ' + newTranscript);
    }, []);
    
    const { isRecording, startListening, stopListening, lang, setLang } = useSpeechToText({ onTranscriptChange: handlePromptChange });

    const handleStyleClick = (style: string, stylePrompt: string) => {
        setActiveStyle(style);
        if (!prompt.toLowerCase().includes(stylePrompt.toLowerCase())) {
            setPrompt(p => `${p} ${stylePrompt}`.trim());
        }
    };
    
    const handleGenerate = async () => {
        if (!modelFile) {
            showAlert('Please upload a model photo.');
            return;
        }
        if (!productFile) {
            showAlert('Please upload a product photo.');
            return;
        }
        if (!prompt.trim()) {
            showAlert('Please provide creative instructions.');
            return;
        }

        setIsLoading(true);
        setGeneratedImage(null);

        try {
            const fullPrompt = `${prompt}, aspect ratio ${aspectRatio}`;
            const resultUrl = await generateProductShoot(
                { base64: modelFile.base64, mimeType: modelFile.file.type },
                { base64: productFile.base64, mimeType: productFile.file.type },
                fullPrompt
            );
            setGeneratedImage(resultUrl);
            onImageGenerated({
                id: Date.now().toString(),
                url: resultUrl,
                prompt: prompt,
                timestamp: Date.now(),
                source: Section.AiStudio,
            });
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            showAlert(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleFileSelect = async (file: File, type: 'model' | 'product') => {
        if (file) {
            const base64 = await fileToBase64(file);
            const imageFile: ImageFile = {
                file,
                previewUrl: URL.createObjectURL(file),
                base64,
            };
            if (type === 'model') setModelFile(imageFile);
            else setProductFile(imageFile);
        }
    };

    const stylePresets = [
        { id: 'professional', label: 'Professional Studio', emoji: '🏢', prompt: 'professional studio lighting, clean background, commercial photography style' },
        { id: 'outdoor', label: 'Outdoor Lifestyle', emoji: '🌅', prompt: 'natural outdoor setting, golden hour lighting, lifestyle photography' },
        { id: 'social', label: 'Social Media', emoji: '📱', prompt: 'trendy Instagram-style, vibrant colors, social media ready' },
        { id: 'ecommerce', label: 'E-commerce', emoji: '🛒', prompt: 'clean white background, product-focused, Amazon-style photography' }
    ];

    return (
        <div className="container mx-auto px-4">
            <div className="text-center mb-10">
                <h1 className="text-4xl md:text-6xl font-bold neon-text mb-4">AI Product Shoot Studio</h1>
                <p className="text-lg text-gray-300 max-w-2xl mx-auto">Transform your product photos with AI. Upload your model and product, add creative instructions, and get stunning results!</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mb-8">
                <ImageUpload title="Model Photo" emoji="📸" onFileChange={(file) => handleFileSelect(file, 'model')} accentColor="cyan" />
                <ImageUpload title="Product Photo" emoji="📦" onFileChange={(file) => handleFileSelect(file, 'product')} accentColor="pink" />
            </div>

            <div className="glass rounded-xl p-6 neon-border mb-8">
                <h3 className="text-xl font-semibold mb-4 text-center text-yellow-400">💭 Creative Instructions</h3>
                <div className="relative">
                    <textarea 
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., 'Model holding the smartphone with a confident smile in a modern office setting'"
                        className="w-full p-4 text-base bg-gray-800 border-2 border-cyan-400 rounded-lg text-white placeholder-gray-400 focus:border-pink-400 focus:outline-none transition-colors min-h-[120px] resize-none"
                        maxLength={500}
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
                        <div className="text-sm text-gray-400">
                            <span>{prompt.length}</span>/500 characters
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mb-8">
                <div className="glass rounded-xl p-6 neon-border">
                     <h3 className="text-xl font-semibold mb-4 text-center text-purple-400">🎨 Style Presets</h3>
                     <div className="grid grid-cols-2 gap-3">
                        {stylePresets.map(style => (
                            <button key={style.id} onClick={() => handleStyleClick(style.id, style.prompt)} className={`p-3 rounded-lg text-center transition-colors border-2 ${activeStyle === style.id ? 'border-cyan-400 bg-cyan-900/50' : 'bg-gray-700 hover:bg-gray-600 border-transparent'}`}>
                                <div className="text-2xl mb-1">{style.emoji}</div>
                                <div className="text-sm">{style.label}</div>
                            </button>
                        ))}
                    </div>
                </div>
                <div className="glass rounded-xl p-6 neon-border">
                    <h3 className="text-xl font-semibold mb-4 text-center text-green-400">📐 Image Size</h3>
                    <select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value as AspectRatio)} className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white text-base">
                        <option value="16:9">16:9 (Landscape)</option>
                        <option value="9:16">9:16 (Portrait/Reel)</option>
                        <option value="1:1">1:1 (Square/Instagram)</option>
                    </select>
                    <div className="mt-4 text-sm text-gray-400 space-y-1">
                        <p>• 16:9 - Perfect for YouTube, websites</p>
                        <p>• 9:16 - Ideal for Instagram Stories, TikTok</p>
                        <p>• 1:1 - Great for Instagram posts, Facebook</p>
                    </div>
                </div>
            </div>

            <div className="text-center mb-8">
                <button onClick={handleGenerate} disabled={isLoading} className="px-8 py-4 text-xl neon-button rounded-xl text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed">
                    {isLoading ? 'Generating...' : '✨ Generate AI Product Shoot'}
                </button>
            </div>

             {(isLoading || generatedImage) && (
                <div className="glass rounded-xl p-6 neon-border">
                    <h3 className="text-2xl font-semibold mb-6 text-center text-cyan-400">🎯 Generated Result</h3>
                    {isLoading && (
                        <div className="text-center py-12">
                            <LoadingSpinner />
                            <p className="text-lg text-gray-300 mt-4">Creating your AI product shoot...</p>
                            <p className="text-sm text-gray-500 mt-2">This may take 30-60 seconds</p>
                        </div>
                    )}
                    {generatedImage && !isLoading && (
                        <div>
                            <div className="grid md:grid-cols-2 gap-6 mb-6">
                                <div className="text-center">
                                    <h4 className="text-lg font-semibold mb-3 text-yellow-400">📷 Original Product</h4>
                                    <div className="bg-gray-800 rounded-lg p-4">
                                        <img src={productFile?.previewUrl} alt="Original Product" className="max-w-full h-64 object-contain rounded-lg mx-auto" />
                                    </div>
                                </div>
                                <div className="text-center">
                                    <h4 className="text-lg font-semibold mb-3 text-green-400">✨ AI Generated Shoot</h4>
                                    <div className="bg-gray-800 rounded-lg p-4">
                                        <img src={generatedImage} alt="AI Generated" className="max-w-full h-64 object-contain rounded-lg mx-auto" />
                                    </div>
                                </div>
                            </div>
                            <div className="text-center">
                                <a href={generatedImage} download={`sagar-ai-shoot-${Date.now()}.png`} className="inline-block px-6 py-3 neon-button rounded-lg text-white font-semibold">
                                    💾 Download High Quality Image
                                </a>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default AiStudio;
