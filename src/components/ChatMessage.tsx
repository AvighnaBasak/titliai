'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { type Message } from '@/lib/db';
import { Copy, Check, RefreshCw, Pencil, X } from 'lucide-react';
import Image from 'next/image';
import pcIcon from '@/assets/pc.png';

interface ChatMessageProps {
    message: Message;
    isStreaming?: boolean;
    onRegenerate?: (messageIndex: number) => void;
    onEditUserMessage?: (messageIndex: number, newContent: string) => void;
    messageIndex?: number;
}

const CodeBlock = ({ className, children }: any) => {
    const [isCopied, setIsCopied] = useState(false);
    const isInline = !className;

    if (isInline) {
        return (
            <code className="px-1 py-0.5 bg-white/50 border border-text-dark/10 rounded text-xs md:text-sm text-[#D95D39] font-mono">
                {children}
            </code>
        );
    }

    const handleCopy = async () => {
        const text = String(children).replace(/\n$/, '');
        try {
            await navigator.clipboard.writeText(text);
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy text: ', err);
        }
    };

    return (
        <div className="my-2 md:my-4 rounded-xl overflow-hidden border border-text-dark/10 bg-[#FFFBF5] shadow-sm">
            <div className="flex items-center justify-between px-3 md:px-4 py-1.5 md:py-2 bg-[#EFEBE0] border-b border-text-dark/5 text-[10px] md:text-xs text-text-dark/60 font-mono">
                <span>Code</span>
                <button
                    onClick={handleCopy}
                    className="flex items-center gap-1 hover:text-text-dark transition-colors"
                    title="Copy code"
                >
                    {isCopied ? <Check size={12} /> : <Copy size={12} />}
                    {isCopied ? 'Copied!' : 'Copy'}
                </button>
            </div>
            <code className="block p-2.5 md:p-4 text-xs md:text-sm font-mono overflow-x-auto text-text-dark/90">
                {children}
            </code>
        </div>
    );
};

export default function ChatMessage({
    message,
    isStreaming,
    onRegenerate,
    onEditUserMessage,
    messageIndex,
}: ChatMessageProps) {
    const [isCopied, setIsCopied] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editContent, setEditContent] = useState(message.content);
    const isUser = message.role === 'user';

    const handleCopyMessage = async () => {
        try {
            await navigator.clipboard.writeText(message.content);
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy: ', err);
        }
    };

    const handleRegenerate = () => {
        if (onRegenerate && messageIndex !== undefined) {
            onRegenerate(messageIndex);
        }
    };

    const handleEditSubmit = () => {
        if (onEditUserMessage && messageIndex !== undefined && editContent.trim()) {
            onEditUserMessage(messageIndex, editContent.trim());
            setIsEditing(false);
        }
    };

    const handleEditCancel = () => {
        setEditContent(message.content);
        setIsEditing(false);
    };

    if (isUser) {
        return (
            <div className="flex justify-end pt-2 pb-5 w-full animate-fade-in group">
                <div className="flex items-start gap-2">
                    {/* Edit Button (visible on hover) */}
                    {!isEditing && onEditUserMessage && (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="mt-3 p-1.5 text-text-dark/0 group-hover:text-text-dark/40 hover:!text-text-dark transition-colors rounded-full hover:bg-black/5"
                            title="Edit message"
                        >
                            <Pencil size={14} />
                        </button>
                    )}

                    {isEditing ? (
                        <div className="w-full" style={{ maxWidth: '90%' }}>
                            <div className="bg-[#FFDAC1] rounded-[24px] rounded-br-none shadow-sm p-4">
                                <textarea
                                    value={editContent}
                                    onChange={(e) => setEditContent(e.target.value)}
                                    className="w-full bg-transparent border-none outline-none resize-none text-text-dark font-medium leading-relaxed font-mono"
                                    rows={3}
                                    autoFocus
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleEditSubmit();
                                        }
                                        if (e.key === 'Escape') {
                                            handleEditCancel();
                                        }
                                    }}
                                />
                                <div className="flex justify-end gap-2 mt-2">
                                    <button
                                        onClick={handleEditCancel}
                                        className="px-3 py-1.5 text-xs font-mono text-text-dark/60 hover:text-text-dark rounded-full hover:bg-black/5 transition-colors flex items-center gap-1"
                                    >
                                        <X size={12} /> Cancel
                                    </button>
                                    <button
                                        onClick={handleEditSubmit}
                                        className="px-3 py-1.5 text-xs font-mono bg-text-dark text-pastel-cream rounded-full hover:bg-pastel-pink transition-colors"
                                    >
                                        Submit
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div
                            className="bg-[#FFDAC1] rounded-[20px] md:rounded-[24px] rounded-br-none shadow-sm text-text-dark font-medium leading-relaxed max-w-[90%] p-[10px_14px] md:p-[15px_20px]"
                        >
                            <p className="whitespace-pre-wrap text-sm md:text-base">{message.content}</p>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // Titli (AI) messages
    return (
        <div className="pt-1 pb-3 md:pt-2 md:pb-5 w-full animate-fade-in max-w-3xl">
            <div className="flex items-start gap-2.5 md:gap-4 mb-1 md:mb-2">
                {/* Titli Avatar */}
                <div className="mt-1 w-6 h-6 md:w-8 md:h-8 rounded-full bg-pastel-mint flex items-center justify-center text-text-dark shadow-sm overflow-visible">
                    <Image src={pcIcon} alt="Titli" width={28} height={28} className="md:hidden" unoptimized />
                    <Image src={pcIcon} alt="Titli" width={34} height={34} className="hidden md:block" unoptimized />
                </div>

                <div className="flex-1 min-w-0">
                    <div className="prose prose-sm md:prose-lg prose-p:text-text-dark prose-headings:text-text-dark max-w-none">
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm, remarkMath]}
                            rehypePlugins={[rehypeKatex]}
                            components={{
                                p: ({ children }) => (
                                    <p className="text-[#4A5D45] leading-relaxed md:leading-loose mb-3 md:mb-6 font-normal text-sm md:text-base">
                                        {children}
                                    </p>
                                ),
                                strong: ({ children }) => (
                                    <strong className="font-bold text-[#2A3D25]">{children}</strong>
                                ),
                                a: ({ href, children }) => (
                                    <a href={href} target="_blank" rel="noopener noreferrer" className="text-[#2A3D25] underline decoration-1 underline-offset-4 hover:text-black transition-colors font-medium text-sm md:text-base">
                                        {children}
                                    </a>
                                ),
                                h1: ({ children }) => (
                                    <h1 className="text-lg md:text-2xl font-bold mb-3 md:mb-5 mt-6 md:mt-10 text-[#2A3D25]">{children}</h1>
                                ),
                                h2: ({ children }) => (
                                    <h2 className="text-base md:text-xl font-bold mb-2 md:mb-4 mt-5 md:mt-8 text-[#2A3D25]">{children}</h2>
                                ),
                                h3: ({ children }) => (
                                    <h3 className="text-sm md:text-lg font-bold mb-2 md:mb-3 mt-4 md:mt-7 text-[#2A3D25]">{children}</h3>
                                ),
                                code: CodeBlock,
                                ul: ({ children }) => (
                                    <ul className="list-disc list-outside ml-4 md:ml-5 mb-3 md:mb-6 mt-2 md:mt-3 space-y-1.5 md:space-y-3 text-[#4A5D45] text-sm md:text-base">
                                        {children}
                                    </ul>
                                ),
                                ol: ({ children }) => (
                                    <ol className="list-decimal list-outside ml-4 md:ml-5 mb-3 md:mb-6 mt-2 md:mt-3 space-y-1.5 md:space-y-3 text-[#4A5D45] text-sm md:text-base">
                                        {children}
                                    </ol>
                                ),
                                li: ({ children }) => (
                                    <li className="leading-relaxed pl-0.5 md:pl-1 text-sm md:text-base">
                                        {children}
                                    </li>
                                ),
                                blockquote: ({ children }) => (
                                    <blockquote className="border-l-3 md:border-l-4 border-pastel-pink pl-3 md:pl-4 py-1 my-3 md:my-4 italic text-text-dark/70 bg-white/20 rounded-r-lg text-sm md:text-base">
                                        {children}
                                    </blockquote>
                                ),
                                table: ({ children }) => (
                                    <div className="my-3 md:my-5 rounded-lg md:rounded-xl overflow-hidden border border-text-dark/10 shadow-sm">
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-xs md:text-sm text-left border-collapse">
                                                {children}
                                            </table>
                                        </div>
                                    </div>
                                ),
                                thead: ({ children }) => (
                                    <thead className="bg-[#D5E8C7] text-[#2A3D25] text-[10px] md:text-xs uppercase tracking-wider font-bold">
                                        {children}
                                    </thead>
                                ),
                                tbody: ({ children }) => (
                                    <tbody className="bg-[#FFFBF5] divide-y divide-text-dark/8">
                                        {children}
                                    </tbody>
                                ),
                                tr: ({ children }) => (
                                    <tr className="hover:bg-[#F0EBD8]/60 transition-colors even:bg-[#F7F3E8]">
                                        {children}
                                    </tr>
                                ),
                                th: ({ children }) => (
                                    <th className="px-2 py-2 md:px-4 md:py-3 font-bold border-b-2 border-text-dark/15 whitespace-nowrap">
                                        {children}
                                    </th>
                                ),
                                td: ({ children }) => (
                                    <td className="px-2 py-2 md:px-4 md:py-3 text-[#4A5D45] leading-relaxed">
                                        {children}
                                    </td>
                                ),
                            }}
                        >
                            {message.content}
                        </ReactMarkdown>
                    </div>

                    {isStreaming && (
                        <div className="flex gap-1 mt-2">
                            <span className="w-2 h-2 rounded-full bg-pastel-pink animate-bounce delay-0" />
                            <span className="w-2 h-2 rounded-full bg-pastel-mint animate-bounce delay-150" />
                            <span className="w-2 h-2 rounded-full bg-pastel-lime animate-bounce delay-300" />
                        </div>
                    )}

                    {/* Action Buttons - only show when not streaming */}
                    {!isStreaming && (
                        <div className="flex items-center gap-1 mt-3">
                            {/* Copy button */}
                            <button
                                onClick={handleCopyMessage}
                                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono text-text-dark/40 hover:text-text-dark hover:bg-black/5 rounded-full transition-colors"
                                title="Copy response"
                            >
                                {isCopied ? <Check size={13} /> : <Copy size={13} />}
                                {isCopied ? 'Copied' : 'Copy'}
                            </button>

                            {/* Regenerate button */}
                            {onRegenerate && (
                                <button
                                    onClick={handleRegenerate}
                                    className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono text-text-dark/40 hover:text-text-dark hover:bg-black/5 rounded-full transition-colors"
                                    title="Regenerate response"
                                >
                                    <RefreshCw size={13} />
                                    Regenerate
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
        }
      ` }} />
        </div>
    );
}
