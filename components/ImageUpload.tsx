import React, { useState, useRef, ChangeEvent } from 'react';

interface ImageUploadProps {
    title: string;
    emoji: string;
    accentColor: 'cyan' | 'pink' | 'orange';
    onFileChange: (file: File) => void;
    onClear?: (event: React.MouseEvent) => void;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ title, emoji, accentColor, onFileChange, onClear }) => {
    const [preview, setPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setPreview(URL.createObjectURL(file));
            onFileChange(file);
        }
    };
    
    const handleClear = (event: React.MouseEvent) => {
        if (onClear) {
            onClear(event);
            setPreview(null);
            if(fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    const colorClasses = {
        cyan: 'text-cyan-400',
        pink: 'text-pink-400',
        orange: 'text-orange-400',
    };

    return (
        <div className="glass rounded-xl p-6 neon-border">
            <h3 className={`text-xl font-semibold mb-4 text-center ${colorClasses[accentColor]}`}>{emoji} {title}</h3>
            <div className="upload-area rounded-lg p-8 text-center cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                {preview ? (
                    <div>
                        <img src={preview} alt="Preview" className="max-w-full h-48 object-contain rounded-lg mx-auto mb-4" />
                        <p className="text-green-400">✅ Image selected</p>
                        {onClear && (
                            <button onClick={handleClear} className="mt-2 px-3 py-1 bg-red-500 hover:bg-red-600 rounded text-white text-sm z-10 relative">
                                🗑️ Remove
                            </button>
                        )}
                    </div>
                ) : (
                    <div>
                        <div className="text-4xl mb-4">{emoji}</div>
                        <p className="text-gray-300">Click to upload image</p>
                        <p className="text-sm text-gray-500 mt-2">PNG, JPG, WEBP up to 10MB</p>
                    </div>
                )}
            </div>
            <input
                type="file"
                ref={fileInputRef}
                accept="image/png, image/jpeg, image/webp"
                className="hidden"
                onChange={handleFileChange}
            />
        </div>
    );
};

export default ImageUpload;
