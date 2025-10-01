import React, { useEffect, useState } from 'react';

interface Particle {
    id: number;
    style: React.CSSProperties;
}

const GalaxyBackground: React.FC = () => {
    const [particles, setParticles] = useState<Particle[]>([]);

    useEffect(() => {
        const newParticles: Particle[] = [];
        const particleCount = 100;

        for (let i = 0; i < particleCount; i++) {
            const size = Math.random() * 4 + 1;
            const x = Math.random() * 100;
            const y = Math.random() * 100;
            const duration = Math.random() * 6 + 4;
            const delay = Math.random() * 6;

            newParticles.push({
                id: i,
                style: {
                    width: `${size}px`,
                    height: `${size}px`,
                    left: `${x}%`,
                    top: `${y}%`,
                    background: 'radial-gradient(circle, #00ffff, transparent)',
                    animationDuration: `${duration}s`,
                    animationDelay: `${delay}s`,
                }
            });
        }
        setParticles(newParticles);
    }, []);

    return (
        <div className="galaxy-bg">
            {particles.map(p => (
                <div key={p.id} className="particle" style={p.style}></div>
            ))}
        </div>
    );
};

export default GalaxyBackground;
