'use client';

import { useState, useRef, KeyboardEvent } from 'react';
import { Plus, Mic, ArrowUp } from 'lucide-react';

interface ChatInputProps {
    onSend: (message: string, documentContext?: string) => void;
    onFileUpload: (file: File) => void;
    isLoading: boolean;
    documentName?: string;
    onClearDocument?: () => void;
}

export default function ChatInput({
    onSend,
    onFileUpload,
    isLoading,
    documentName,
    onClearDocument,
}: ChatInputProps) {
    const [message, setMessage] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSend = () => {
        if (message.trim() && !isLoading) {
            onSend(message.trim());
            setMessage('');
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && file.type === 'application/pdf') {
            onFileUpload(file);
        } else {
            alert('Please upload a PDF file');
        }
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="w-full mx-auto relative group">
            {/* Main Input Container - Pill Shape */}
            <div
                className="relative bg-[#FFFBF5] rounded-[24px] md:rounded-[30px] border border-[#8c926b] shadow-sm hover:shadow-md transition-shadow duration-300 min-h-[70px] md:min-h-[120px] flex flex-col p-[14px_18px] md:p-[20px_25px]"
            >

                {/* Input Area */}
                <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask Titli"
                    disabled={isLoading}
                    className="w-full bg-transparent border-none outline-none resize-none text-text-dark placeholder-text-dark/40 font-mono text-base md:text-lg flex-1 mb-1 md:mb-2"
                    style={{ minHeight: '36px' }}
                />

                {/* Action Bar (Icons) */}
                <div className="flex justify-between items-center mt-auto">
                    {/* Left: Attachment */}
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isLoading}
                            className="p-2 text-text-dark/60 hover:text-text-dark hover:bg-black/5 rounded-full transition-colors"
                            aria-label="Upload file"
                        >
                            <Plus size={24} strokeWidth={1.5} />
                        </button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="application/pdf"
                            onChange={handleFileChange}
                            className="hidden"
                        />

                        {/* Minimal Document Indicator if file attached */}
                        {documentName && (
                            <span className="text-xs px-2 py-1 bg-pastel-lime/50 rounded-full text-text-dark truncate max-w-[150px]">
                                {documentName}
                            </span>
                        )}
                    </div>

                    {/* Right: Mic or Send */}
                    {message.trim() ? (
                        <button
                            onClick={handleSend}
                            disabled={isLoading}
                            className="p-2 bg-text-dark text-pastel-cream rounded-full hover:bg-pastel-pink transition-all transform hover:scale-105 shadow-sm"
                            aria-label="Send"
                        >
                            <ArrowUp size={25} strokeWidth={2} />
                        </button>
                    ) : (
                        <button
                            className="p-2 text-text-dark/40 hover:text-text-dark hover:bg-black/5 rounded-full transition-colors"
                            aria-label="Voice input"
                        >
                            <Mic size={20} strokeWidth={1.5} />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
