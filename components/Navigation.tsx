import React from 'react';
import { Section } from '../types';

interface NavigationProps {
    activeSection: Section;
    setActiveSection: (section: Section) => void;
}

const Navigation: React.FC<NavigationProps> = ({ activeSection, setActiveSection }) => {
    const navItems = [
        { id: Section.AiStudio, label: 'AI Studio' },
        { id: Section.SmartCreator, label: 'Smart Creator' },
        { id: Section.Gallery, label: 'Gallery' },
    ];

    return (
        <nav className="glass fixed top-16 left-0 right-0 z-50 p-2">
            <div className="container mx-auto flex justify-center space-x-2">
                {navItems.map(item => (
                    <button
                        key={item.id}
                        onClick={() => setActiveSection(item.id)}
                        className={`px-4 py-2 text-sm rounded-lg text-white font-semibold transition-all duration-300 ${activeSection === item.id ? 'neon-button' : 'bg-gray-700/50 hover:bg-gray-600/50'}`}
                    >
                        {item.label}
                    </button>
                ))}
            </div>
        </nav>
    );
};

export default Navigation;
