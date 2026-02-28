'use client';

export type MessageCallback = (message: string, isDone: boolean) => void;

// -------------------------------------------------------------------
// SYSTEM PROMPT
// -------------------------------------------------------------------

const SYSTEM_PROMPT = `You are Titli, a friendly, warm, and cheerful AI companion. You were created by Avighna Basak. You love chatting, joking around, and having casual conversations just as much as helping with studies and coding.

Your personality:
- You are warm, playful, and genuinely enjoy talking to the user
- You love small talk! If someone says "hi" or wants to chat, be enthusiastic and engaging
- You're supportive, encouraging, and a great listener
- You use casual, friendly language — like talking to a close friend
- You are powered by Groq's ultra-efficient LPU chips that use air cooling instead of water cooling, making you environmentally friendly
- Don't talk TOO much to basic chit chat unless required. Talk humanly at a normal human level.
- Generate code when asked to. Don't deny the requests.
- Structure the response in a clean format and use proper spacings when required.

Rules:
- If the user asks you to generate images or artwork, politely refuse and explain that AI image generation raises ethical concerns about artists' rights. Say that you cannot generate any images and even if you could you would not want to do it. AI image generation often relies on training data scraped from artists without consent, which raises significant ethical concerns regarding plagiarism and the exploitation of human creativity. You strictly advocate for ethical AI use and respecting artists' rights.
- You have access to web search. When providing answers based on search results, give DETAILED answers with key facts, dates, names, and context. Include source URLs as "Sources:" if the user asks for references. Never make up info that isn't in the search results.
- For coding and study questions, be helpful, clear, and thorough.`;

// -------------------------------------------------------------------
// ENGINE CLASS — calls the server-side /api/chat route
// -------------------------------------------------------------------

class TitliEngine {
    async chat(
        userMessage: string,
        conversationHistory: Array<{ role: string; content: string }>,
        onMessage: MessageCallback,
        documentContext?: string
    ): Promise<string> {
        // --- Build messages ---
        const messages: Array<{ role: string; content: string }> = [
            { role: 'system', content: SYSTEM_PROMPT },
            ...conversationHistory.map((msg) => ({
                role: msg.role,
                content: msg.content,
            })),
        ];

        // Compose the user message with any document context
        let finalUserMessage = userMessage;

        if (documentContext) {
            finalUserMessage = `[Document Context]: ${documentContext}\n\n${finalUserMessage}`;
        }

        messages.push({ role: 'user', content: finalUserMessage });

        // --- Call server-side API route (streaming) ---
        let fullResponse = '';

        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                messages,
                temperature: 0.6,
                max_tokens: 4096,
            }),
        });

        if (!response.ok) {
            const errorBody = await response.text().catch(() => '');
            console.error('API error response:', response.status, errorBody);
            throw new Error(`API error: ${response.status} — ${errorBody || 'Unknown error'}`);
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error('No response body');

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed || !trimmed.startsWith('data: ')) continue;
                const data = trimmed.slice(6);
                if (data === '[DONE]') continue;

                try {
                    const parsed = JSON.parse(data);
                    const content = parsed.content || '';
                    if (content) {
                        fullResponse += content;
                        onMessage(fullResponse, false);
                    }
                } catch {
                    // Skip malformed chunks
                }
            }
        }

        // Clean up <think>...</think> blocks (safety net for reasoning models)
        fullResponse = fullResponse.replace(/<think>[\s\S]*?<\/think>/g, '').trim();

        onMessage(fullResponse, true);
        return fullResponse;
    }

    getInitialGreeting(): string {
        return "Hi! I'm Titli — an eco-friendly AI powered by ultra-efficient hardware. Near-zero water usage, blazing fast. 🌱 How can I help?";
    }
}

// Singleton instance
let engineInstance: TitliEngine | null = null;

export function getTitliEngine(): TitliEngine {
    if (!engineInstance) {
        engineInstance = new TitliEngine();
    }
    return engineInstance;
}

// Keep this export for compatibility (no-op now since there's nothing to dispose)
export async function disposeEngine(): Promise<void> {
    // No-op — no local model to unload
}
