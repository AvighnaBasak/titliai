'use client';

import { useState, useEffect, useRef } from 'react';
import Sidebar from '@/components/Sidebar';
import ChatMessage from '@/components/ChatMessage';
import ChatInput from '@/components/ChatInput';
import { getTitliEngine } from '@/lib/llm';
import Image from 'next/image';
import pcIcon from '@/assets/pc.png';
import { chatOperations, type Message } from '@/lib/db';
import { extractTextFromPDF, formatDocumentContext } from '@/lib/pdf';
import WaterMeter from '@/components/WaterMeter';
import WaterLimitPopup from '@/components/WaterLimitPopup';
import { getWaterState, saveWaterState, getRandomWaterUsage, getTodayDateStr, type WaterState } from '@/lib/waterUsage';

export default function Home() {
  // UI state
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Chat state
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState('');
  const [currentChatTitle, setCurrentChatTitle] = useState('New Chat');

  // Document state
  const [documentContext, setDocumentContext] = useState<string | undefined>();
  const [documentName, setDocumentName] = useState<string | undefined>();

  // Water usage state
  const [waterState, setWaterState] = useState<WaterState>({ waterUsed: 0, maxLimit: 550, isStopped: false, lastResetDate: '' });
  const [showWaterLimit, setShowWaterLimit] = useState(false);

  // Refs
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef(getTitliEngine());

  // Initialize on mount
  useEffect(() => {
    initializeChat();
    setWaterState(getWaterState());
  }, []);

  // Check for midnight reset every minute
  useEffect(() => {
    const interval = setInterval(() => {
      const today = getTodayDateStr();
      if (waterState.lastResetDate && waterState.lastResetDate !== today) {
        const reset: WaterState = { waterUsed: 0, maxLimit: 550, isStopped: false, lastResetDate: today };
        setWaterState(reset);
        saveWaterState(reset);
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [waterState.lastResetDate]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, streamingMessage]);

  const initializeChat = async () => {
    try {
      // Check for existing, empty "New Chat" sessions to reuse
      const allChats = await chatOperations.getAllChats();
      let reuseChatId = null;

      for (const chat of allChats) {
        if (chat.title === 'New Chat') {
          // Check if it's truly empty
          const msgs = await chatOperations.getMessages(chat.id!);
          if (msgs.length === 0) {
            reuseChatId = chat.id;
            break;
          }
        }
      }

      if (reuseChatId && typeof reuseChatId === 'string') {
        setCurrentChatId(reuseChatId);
      } else {
        const chatId = await chatOperations.createChat('New Chat');
        setCurrentChatId(chatId);
      }
    } catch (error) {
      console.error('Failed to initialize chat:', error);
    }
  };

  const createNewChat = async () => {
    const chatId = await chatOperations.createChat('New Chat');
    setCurrentChatId(chatId);
    setMessages([]);
    setDocumentContext(undefined);
    setDocumentName(undefined);
    setHasInteracted(false);
    setIsSidebarOpen(false);
    setCurrentChatTitle('New Chat');
  };

  const loadChat = async (chatId: string) => {
    setCurrentChatId(chatId);
    const chatMessages = await chatOperations.getMessages(chatId);
    setMessages(chatMessages);
    setDocumentContext(undefined);
    setDocumentName(undefined);
    setHasInteracted(true);
    setIsSidebarOpen(false);
    const chat = await chatOperations.getChat(chatId);
    if (chat) setCurrentChatTitle(chat.title);
  };

  const generateResponse = async (userMessage: string, historyMessages: Message[], docContext?: string) => {
    if (!currentChatId) return;

    setIsGenerating(true);
    setStreamingMessage('');

    try {
      const history = historyMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      await engineRef.current.chat(
        userMessage,
        history,
        (message, isDone) => {
          setStreamingMessage(message);
          if (isDone) {
            const aiMsg: Message = {
              chatId: currentChatId!,
              role: 'assistant',
              content: message,
              timestamp: new Date(),
            };
            chatOperations.addMessage(aiMsg).then(() => {
              setMessages((prev) => [...prev, aiMsg]);
              setStreamingMessage('');
              setIsGenerating(false);
            });
          }
        },
        docContext
      );
    } catch (error) {
      console.error('Error generating response:', error);
      setIsGenerating(false);
      setStreamingMessage('');
    }
  };

  const handleSendMessage = async (userMessage: string) => {
    if (!currentChatId || isGenerating) return;

    // Check water limit
    if (waterState.isStopped || waterState.waterUsed >= waterState.maxLimit) {
      setShowWaterLimit(true);
      return;
    }

    // Add water usage
    const waterAmt = getRandomWaterUsage();
    const newWater: WaterState = { ...waterState, waterUsed: Math.round((waterState.waterUsed + waterAmt) * 10) / 10 };
    setWaterState(newWater);
    saveWaterState(newWater);

    setHasInteracted(true);

    const userMsg: Message = {
      chatId: currentChatId,
      role: 'user',
      content: userMessage,
      timestamp: new Date(),
      documentContext,
    };
    await chatOperations.addMessage(userMsg);
    setMessages((prev) => [...prev, userMsg]);

    // Update chat title if it's the first message
    const currentMessages = await chatOperations.getMessages(currentChatId);
    if (currentMessages.length <= 1) {
      const title = userMessage.slice(0, 30);
      await chatOperations.updateChatTitle(currentChatId, title);
      setCurrentChatTitle(title);
    }

    // Build history from current messages (before the new one)
    await generateResponse(userMessage, messages, documentContext);

    // Clear document context after use
    setDocumentContext(undefined);
    setDocumentName(undefined);
  };

  const handleRegenerate = async (messageIndex: number) => {
    if (!currentChatId || isGenerating) return;

    const targetMessage = messages[messageIndex];
    if (targetMessage.role !== 'assistant') return;

    // Delete the AI message from DB
    if (targetMessage.id !== undefined) {
      await chatOperations.deleteMessage(targetMessage.id);
    }

    // Remove from state
    const updatedMessages = messages.filter((_, i) => i !== messageIndex);
    setMessages(updatedMessages);

    // Find the user message that preceded this AI message
    const precedingUserMsg = updatedMessages
      .slice(0, messageIndex)
      .reverse()
      .find((m) => m.role === 'user');

    if (!precedingUserMsg) return;

    // History is everything before the user message
    const userMsgIndex = updatedMessages.indexOf(precedingUserMsg);
    const history = updatedMessages.slice(0, userMsgIndex);

    await generateResponse(
      precedingUserMsg.content,
      history,
      precedingUserMsg.documentContext
    );
  };

  const handleEditUserMessage = async (messageIndex: number, newContent: string) => {
    if (!currentChatId || isGenerating) return;

    // Delete all messages from this index onward in DB
    await chatOperations.deleteMessagesFromIndex(currentChatId, messageIndex);

    // Keep only messages before the edited one in state
    const keptMessages = messages.slice(0, messageIndex);
    setMessages(keptMessages);

    // Add the edited user message
    const editedMsg: Message = {
      chatId: currentChatId,
      role: 'user',
      content: newContent,
      timestamp: new Date(),
    };
    await chatOperations.addMessage(editedMsg);
    setMessages((prev) => [...prev, editedMsg]);

    // Re-generate AI response with history up to (but not including) the edited message
    await generateResponse(newContent, keptMessages);
  };

  const handleFileUpload = async (file: File) => {
    try {
      const text = await extractTextFromPDF(file);
      const formatted = formatDocumentContext(text);
      setDocumentContext(formatted);
      setDocumentName(file.name);
    } catch (error) {
      console.error('Error processing PDF:', error);
      alert('Failed to process PDF. Please try again.');
    }
  };

  const handleAddMoreWater = () => {
    const s: WaterState = { ...waterState, maxLimit: waterState.maxLimit + 100, isStopped: false };
    setWaterState(s);
    saveWaterState(s);
    setShowWaterLimit(false);
  };

  const handleStopWater = () => {
    const s: WaterState = { ...waterState, isStopped: true };
    setWaterState(s);
    saveWaterState(s);
    setShowWaterLimit(false);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-white/20">
      {/* Main Content */}
      <>
        <Sidebar
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
          currentChatId={currentChatId}
          onChatSelect={loadChat}
          onNewChat={createNewChat}
          waterUsed={waterState.waterUsed}
          waterMaxLimit={waterState.maxLimit}
        />

        {/* Main Area - Adjusts based on interaction */}
        <div
          className={`absolute inset-y-0 right-0 flex flex-col transition-all duration-500 ease-in-out pt-[60px] md:pt-0 w-full md:w-[calc(100%-70px)] md:left-[70px] ${isSidebarOpen ? 'md:left-[330px] md:w-[calc(100%-330px)]' : ''
            }`}
        >

          {/* 1. Center View (Initial State) */}
          {!hasInteracted && (
            <div className="flex-1 flex flex-col items-center justify-center p-8 animate-fade-in pb-32">
              <div className="flex items-center gap-2 select-none" style={{ marginBottom: '6px' }}>
                <Image src={pcIcon} alt="Titli" width={28} height={28} unoptimized />
                <span className="text-lg md:text-xl font-medium text-[#8c926b] font-mono">Hiii im Titli!</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-[#8c926b] font-mono select-none" style={{ marginBottom: '24px' }}>
                What can I help you with?
              </h1>
              <div className="w-full transform hover:scale-[1.01] transition-transform duration-300" style={{ maxWidth: '700px' }}>
                <ChatInput
                  onSend={handleSendMessage}
                  onFileUpload={handleFileUpload}
                  isLoading={isGenerating}
                  documentName={documentName}
                  onClearDocument={() => {
                    setDocumentContext(undefined);
                    setDocumentName(undefined);
                  }}
                />
                <p
                  style={{ textAlign: 'center', fontSize: '13px', marginTop: '20px', lineHeight: '1.7', opacity: 0.45 }}
                  className="font-mono text-text-dark"
                >
                  Titli is an environmentally friendly AI — near-zero water usage, 10x more energy efficient.
                  <br />
                  To learn more, click on <strong>About</strong> in the sidebar.
                </p>
              </div>
            </div>
          )}

          {/* 2. Chat View (Active State) */}
          {hasInteracted && (
            <div className="flex flex-col h-full" style={{ paddingTop: '20px' }}>
              {/* Chat Topic Header */}
              <div
                style={{ backgroundColor: 'rgb(237, 232, 216)', backdropFilter: 'blur(4px)' }}
                className="flex-none text-center py-2 md:py-4 z-10 sticky top-0 border-b border-text-dark/5"
              >
                <h2 className="text-sm md:text-xl font-bold text-text-dark/80 truncate px-4">{currentChatTitle}</h2>
              </div>

              {/* Messages Area */}
              <div
                ref={chatContainerRef}
                className="flex-1 overflow-y-auto px-4 md:px-0 pb-4 scroll-smooth"
              >
                <div
                  style={{ maxWidth: '900px', margin: '0 auto', paddingTop: '24px' }}
                  className="mx-auto flex flex-col"
                >
                  {messages.map((msg, index) => (
                    <ChatMessage
                      key={msg.id}
                      message={msg}
                      messageIndex={index}
                      onRegenerate={msg.role === 'assistant' ? handleRegenerate : undefined}
                      onEditUserMessage={msg.role === 'user' ? handleEditUserMessage : undefined}
                    />
                  ))}
                  {streamingMessage && (
                    <ChatMessage
                      message={{
                        chatId: currentChatId!,
                        role: 'assistant',
                        content: streamingMessage,
                        timestamp: new Date(),
                      }}
                      isStreaming={true}
                    />
                  )}
                  {/* Invisible div for scroll anchoring */}
                  <div className="h-4" />
                </div>
              </div>

              {/* Input Area - pinned to bottom of flex column */}
              <div
                style={{
                  paddingLeft: '16px',
                  paddingRight: '16px',
                  background: 'linear-gradient(to bottom, rgba(255, 251, 245, 0) 0%, rgba(255, 251, 245, 0.5) 20%, rgba(255, 251, 245, 0.9) 100%)'
                }}
                className="flex-none pt-4 pb-3 md:pt-10 md:pb-6"
              >
                <div style={{ maxWidth: '700px', marginLeft: 'auto', marginRight: 'auto' }}>
                  <ChatInput
                    onSend={handleSendMessage}
                    onFileUpload={handleFileUpload}
                    isLoading={isGenerating}
                    documentName={documentName}
                    onClearDocument={() => {
                      setDocumentContext(undefined);
                      setDocumentName(undefined);
                    }}
                  />
                  <p
                    style={{ textAlign: 'center', fontSize: '12px', marginTop: '16px', opacity: 0.3 }}
                    className="hidden md:block font-mono text-text-dark"
                  >
                    Titli is environmentally friendly — near-zero water usage. Click About to learn more.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </>

      {/* Water Meter - Desktop vertical */}
      <WaterMeter waterUsed={waterState.waterUsed} maxLimit={waterState.maxLimit} orientation="vertical" />

      {/* Water Limit Popup */}
      {showWaterLimit && <WaterLimitPopup onAddMore={handleAddMoreWater} onStop={handleStopWater} />}
    </div>
  );
}
