# 🦋 Titli - Your Local AI Study Companion

A beautiful, eco-conscious AI chat application that runs **100% locally** in your browser using WebLLM. Zero data center water consumption, complete privacy.

## ✨ Features

### Core Features
- **🌱 Fully Local AI**: Powered by Llama-3.2-3B running entirely in your browser via WebLLM
- **💧 Zero Water Usage**: No data centers, no cloud processing
- **🔒 Complete Privacy**: Your conversations never leave your device
- **📚 Document Intelligence**: Upload PDFs to give Titli context for your questions
- **💾 Local Chat History**: All conversations stored in IndexedDB using Dexie.js
- **⚡ Streaming Responses**: Real-time AI responses as they're generated

### UI/UX
- **Gritty Minimalist Aesthetic**: Paper white, forest green, and stone gray palette
- **Gemini-Inspired Interface**: Clean, modern chat UI
- **Immersive Loading**: Beautiful loading screen with progress tracking
- **Collapsible Sidebar**: Access your previous chats
- **Sleep Mode**: Automatically disposes the engine after 10 minutes of inactivity to save battery
- **Eco Stats Footer**: Track your environmental impact (spoiler: it's zero!)

## 🚀 Getting Started

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### First Run

On your first visit, Titli will:
1. Download the Llama-3.2-3B model (~1.5GB)
2. Initialize the WebLLM engine
3. Display a progress bar showing download status
4. Greet you once ready!

**Note**: The initial download may take a few minutes depending on your connection. The model is cached in your browser, so subsequent visits will load instantly.

## 🎨 Design Philosophy

### Eco-Zen Aesthetic
- **Paper White** (#F9F9F9): Clean, readable background
- **Forest Green** (#2D4F1E): Primary accent, representing growth and nature
- **Stone Gray** (#5A5A5A): Text and subtle elements
- **Soft Green** (#D4E8D0): User message bubbles

### Gritty Minimalism
- Subtle grain texture overlay
- Clean typography with Geist Sans
- E-ink inspired markdown rendering for AI responses
- Micro-animations for smooth interactions

## 📖 Usage

### Basic Chat
1. Type your question in the input box
2. Press `Enter` to send (or `Shift+Enter` for new line)
3. Titli will respond with streaming text

### Document Intelligence
1. Click the 📎 attachment icon
2. Upload a PDF file
3. The PDF text will be extracted and used as context
4. Ask questions about the document
5. Context is cleared after each message

### Chat Management
1. Click the menu icon (☰) to open the sidebar
2. View all previous chats
3. Click a chat to load it
4. Click "New Chat" to start fresh
5. Delete chats by hovering and clicking the trash icon

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS v4
- **AI Engine**: @mlc-ai/web-llm (Llama-3.2-3B)
- **Database**: Dexie.js (IndexedDB)
- **PDF Parsing**: pdf.js
- **Markdown**: react-markdown with remark-gfm
- **Icons**: Lucide React

## 🌍 Environmental Impact

Traditional AI assistants consume massive amounts of data center resources:
- Water for cooling
- Electricity for servers
- Carbon emissions from power generation

**Titli is different**:
- ✅ Zero data center water usage
- ✅ Zero server electricity
- ✅ Zero network bandwidth after initial download
- ✅ All processing happens on your device

## 🔋 Battery Optimization

Titli includes a "Sleep Mode" feature:
- After 10 minutes of inactivity, the AI engine is disposed
- This frees up memory and reduces battery drain
- The engine re-initializes when you return (cached, so it's fast!)

## 🎁 Built With Love

This is a gift for someone who cares deeply about the environment and privacy. Every feature was designed with intention:
- No tracking, no analytics
- No data collection whatsoever
- Beautiful, calming design
- Respectful of your device's resources

## 📝 License

MIT License - feel free to use and modify!

---

Made with 🌱 and ❤️
