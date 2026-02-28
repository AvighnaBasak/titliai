import Dexie, { type EntityTable } from 'dexie';

// Types
export interface Message {
    id?: number;
    chatId: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
    documentContext?: string;
}

export interface Chat {
    id?: string;
    title: string;
    createdAt: Date;
    lastMessageAt: Date;
}

// Database
class TitliDatabase extends Dexie {
    chats!: EntityTable<Chat, 'id'>;
    messages!: EntityTable<Message, 'id'>;

    constructor() {
        super('TitliDB');
        this.version(1).stores({
            chats: 'id, createdAt, lastMessageAt',
            messages: '++id, chatId, timestamp',
        });
    }
}

export const db = new TitliDatabase();

// Database operations
export const chatOperations = {
    async createChat(title: string): Promise<string> {
        const chatId = `chat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        await db.chats.add({
            id: chatId,
            title,
            createdAt: new Date(),
            lastMessageAt: new Date(),
        });
        return chatId;
    },

    async getAllChats(): Promise<Chat[]> {
        return await db.chats.orderBy('lastMessageAt').reverse().toArray();
    },

    async getChat(chatId: string): Promise<Chat | undefined> {
        return await db.chats.get(chatId);
    },

    async updateChatTitle(chatId: string, title: string): Promise<void> {
        await db.chats.update(chatId, { title });
    },

    async deleteChat(chatId: string): Promise<void> {
        await db.messages.where('chatId').equals(chatId).delete();
        await db.chats.delete(chatId);
    },

    async addMessage(message: Omit<Message, 'id'>): Promise<number> {
        const messageId = await db.messages.add(message as Message);
        await db.chats.update(message.chatId, { lastMessageAt: new Date() });
        return messageId as number;
    },

    async getMessages(chatId: string): Promise<Message[]> {
        return await db.messages.where('chatId').equals(chatId).sortBy('timestamp');
    },

    async updateMessage(messageId: number, content: string): Promise<void> {
        await db.messages.update(messageId, { content });
    },

    async deleteMessage(messageId: number): Promise<void> {
        await db.messages.delete(messageId);
    },

    async deleteMessagesFromIndex(chatId: string, fromIndex: number): Promise<void> {
        const allMessages = await db.messages.where('chatId').equals(chatId).sortBy('timestamp');
        const toDelete = allMessages.slice(fromIndex);
        for (const msg of toDelete) {
            if (msg.id !== undefined) {
                await db.messages.delete(msg.id);
            }
        }
    },
};
