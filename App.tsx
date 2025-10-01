import React, { useState, useEffect } from 'react';
import { Section, GalleryItem } from './types';
import Header from './components/Header';
import Navigation from './components/Navigation';
import GalaxyBackground from './components/GalaxyBackground';
import AiStudio from './components/AiStudio';
import SmartCreator from './components/SmartCreator';
import Gallery from './components/Gallery';
import CustomAlert from './components/CustomAlert';

const App: React.FC = () => {
    const [activeSection, setActiveSection] = useState<Section>(Section.AiStudio);
    const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
    const [alert, setAlert] = useState<{ message: string; type: 'error' | 'success' } | null>(null);

    useEffect(() => {
        try {
            const storedGallery = localStorage.getItem('sagar-photo-gallery');
            if (storedGallery) {
                setGalleryItems(JSON.parse(storedGallery));
            }
        } catch (error) {
            console.error("Failed to load gallery from localStorage:", error);
        }
    }, []);

    const handleAddGalleryItem = (newItem: GalleryItem) => {
        setGalleryItems(prevItems => {
            const updatedItems = [newItem, ...prevItems];
            try {
                localStorage.setItem('sagar-photo-gallery', JSON.stringify(updatedItems));
            } catch (error) {
                console.error("Failed to save gallery to localStorage:", error);
                showAlert('Failed to save image to gallery.', 'error');
            }
            return updatedItems;
        });
    };

    const showAlert = (message: string, type: 'error' | 'success' = 'error') => {
        setAlert({ message, type });
    };

    const renderSection = () => {
        switch (activeSection) {
            case Section.AiStudio:
                return <AiStudio onImageGenerated={handleAddGalleryItem} showAlert={showAlert} />;
            case Section.SmartCreator:
                return <SmartCreator onImageGenerated={handleAddGalleryItem} showAlert={showAlert} />;
            case Section.Gallery:
                return <Gallery items={galleryItems} />;
            default:
                return <AiStudio onImageGenerated={handleAddGalleryItem} showAlert={showAlert} />;
        }
    };

    return (
        <>
            <GalaxyBackground />
            <Header />
            <Navigation activeSection={activeSection} setActiveSection={setActiveSection} />

            <main className="pt-32 pb-10">
                {renderSection()}
            </main>
            
            <footer className="glass mt-20 py-6">
                <div className="container mx-auto px-4 text-center">
                    <p className="text-gray-400">
                        ⚡ Made by <span className="neon-text font-semibold">Sagar mini app creator</span> ⚡
                    </p>
                    <p className="text-sm text-gray-500 mt-2">
                        Powered by Advanced AI Technology
                    </p>
                </div>
            </footer>

            {alert && (
                <CustomAlert
                    message={alert.message}
                    onClose={() => setAlert(null)}
                />
            )}
        </>
    );
};

export default App;
