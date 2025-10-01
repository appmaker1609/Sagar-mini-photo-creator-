import React from 'react';

const Header: React.FC = () => {
    return (
        <header className="glass fixed top-0 left-0 right-0 z-50 p-4">
            <div className="container mx-auto text-center">
                <div className="text-3xl md:text-4xl font-bold neon-text">
                    🌟 Sagar mini Photo creator
                </div>
            </div>
        </header>
    );
};

export default Header;
