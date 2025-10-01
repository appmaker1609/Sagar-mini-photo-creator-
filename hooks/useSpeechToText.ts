import { useState, useEffect, useRef } from 'react';

// FIX: Define the SpeechRecognition interface to resolve TypeScript errors,
// as the Web Speech API is not a standard part of the DOM library for all TS configurations.
interface SpeechRecognition {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    onstart: () => void;
    onend: () => void;
    onresult: (event: any) => void;
    start: () => void;
    stop: () => void;
}

interface SpeechToTextOptions {
    onTranscriptChange: (transcript: string) => void;
}

const useSpeechToText = ({ onTranscriptChange }: SpeechToTextOptions) => {
    const [isRecording, setIsRecording] = useState(false);
    const [lang, setLang] = useState('en-US');
    const recognitionRef = useRef<SpeechRecognition | null>(null);

    useEffect(() => {
        // FIX: Cast `window` to `any` to access browser-specific, non-standard APIs
        // like `SpeechRecognition` and `webkitSpeechRecognition`.
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.warn("Speech recognition not supported in this browser.");
            return;
        }

        const recognition: SpeechRecognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = lang;

        recognition.onstart = () => {
            setIsRecording(true);
        };

        recognition.onend = () => {
            setIsRecording(false);
        };

        recognition.onresult = (event) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                }
            }
            if (finalTranscript) {
                 onTranscriptChange(finalTranscript);
            }
        };
        
        recognitionRef.current = recognition;

    }, [lang, onTranscriptChange]);

    const startListening = () => {
        if (recognitionRef.current && !isRecording) {
            try {
                recognitionRef.current.start();
            } catch (error) {
                console.error("Speech recognition error:", error);
            }
        }
    };

    const stopListening = () => {
        if (recognitionRef.current && isRecording) {
            recognitionRef.current.stop();
        }
    };
    
    return { isRecording, startListening, stopListening, setLang, lang };
};

export default useSpeechToText;