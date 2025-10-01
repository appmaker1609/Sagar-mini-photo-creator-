import React from 'react';
import { GalleryItem } from '../types';

interface GalleryProps {
    items: GalleryItem[];
}

const Gallery: React.FC<GalleryProps> = ({ items }) => {
    return (
        <div className="container mx-auto px-4">
            <div className="text-center mb-10">
                <h1 className="text-4xl md:text-6xl font-bold neon-text mb-4">Your Gallery</h1>
                <p className="text-lg text-gray-300">Browse your created images.</p>
            </div>

            {items.length === 0 ? (
                <div className="glass rounded-xl p-10 text-center neon-border max-w-md mx-auto">
                    <div className="text-5xl mb-4">🖼️</div>
                    <p className="text-gray-300 text-lg">Your gallery is empty.</p>
                    <p className="text-gray-400">Images you create will appear here.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {items.map(item => (
                        <div key={item.id} className="glass rounded-xl p-4 neon-border group relative overflow-hidden">
                            <img src={item.url} alt={item.prompt} className="w-full h-56 object-cover rounded-lg mb-2 transition-transform duration-300 group-hover:scale-105" />
                            <div className="absolute inset-0 bg-black/70 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between">
                                <p className="text-sm text-gray-200 line-clamp-4">{item.prompt}</p>
                                <div className="text-right">
                                     <a href={item.url} download={`sagar-creation-${item.id}.png`} className="inline-block px-3 py-1 text-sm bg-cyan-500 hover:bg-cyan-600 rounded-md text-white font-semibold">
                                        Download
                                    </a>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Gallery;
