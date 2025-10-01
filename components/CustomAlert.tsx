import React, { useEffect } from 'react';

interface CustomAlertProps {
    message: string;
    onClose: () => void;
}

const CustomAlert: React.FC<CustomAlertProps> = ({ message, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(onClose, 5000);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="glass p-6 rounded-lg shadow-lg max-w-sm w-full mx-4 neon-border">
                <p className="text-white mb-4 text-center">{message}</p>
                <div className="text-center">
                    <button 
                        className="px-6 py-2 neon-button rounded-lg text-white font-semibold" 
                        onClick={onClose}
                    >
                        OK
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CustomAlert;
