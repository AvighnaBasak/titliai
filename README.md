# 🦋 Titli - Eco-Friendly AI Study Companion

A beautiful, eco-conscious AI chatbot powered by **Groq's ultra-efficient LPU chips** and **DeepSeek-R1**. Near-zero water usage, blazing fast inference, runs perfectly on any device.

## ✨ Features

### Core Features
- **🌱 Eco-Friendly AI**: Powered by Groq LPU chips that use air cooling instead of water cooling
- **💧 Near-Zero Water Usage**: No water-intensive data center cooling
- **⚡ Blazing Fast**: ~300 words per second via Groq's specialized inference hardware
- **🧠 High Intelligence**: Uses DeepSeek-R1, a state-of-the-art reasoning model
- **📱 Device Friendly**: Runs perfectly on 8GB laptops and older phones
- **📚 Document Intelligence**: Upload PDFs to give Titli context for your questions
- **💾 Local Chat History**: All conversations stored in IndexedDB using Dexie.js
- **⚡ Streaming Responses**: Real-time AI responses as they're generated
- **🔍 Smart Web Search**: Automatic keyword-based search for current events

### UI/UX
- **Gritty Minimalist Aesthetic**: Paper white, forest green, and stone gray palette
- **Gemini-Inspired Interface**: Clean, modern chat UI
- **Collapsible Sidebar**: Access your previous chats
- **About Page**: Learn about Titli's environmental impact

## 🚀 Getting Started

### Installation

```bash
# Install dependencies
npm install

# Set up environment variables
# Create a .env.local file with your API keys:
# GROQ_API_KEY=your_groq_api_key
# JINA_API_KEY=your_jina_api_key

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### First Run

Titli is ready instantly — no model downloads required! The AI runs on Groq's cloud infrastructure, so there's no waiting for model initialization.

## 🎨 Design Philosophy

### Eco-Zen Aesthetic
- **Paper White** (#F9F9F9): Clean, readable background
- **Forest Green** (#2D4F1E): Primary accent, representing growth and nature
- **Stone Gray** (#5A5A5A): Text and subtle elements
- **Soft Green** (#D4E8D0): User message bubbles

### Gritty Minimalism
- Subtle grain texture overlay
- Clean typography with JetBrains Mono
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

### About
Click the **About** button at the bottom of the sidebar to learn about Titli's environmental impact compared to standard cloud AI.

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS v4
- **AI Engine**: Groq API (DeepSeek-R1-Distill-Llama-70B)
- **Database**: Dexie.js (IndexedDB)
- **PDF Parsing**: pdf.js
- **Markdown**: react-markdown with remark-gfm
- **Icons**: Lucide React
- **Web Search**: Jina AI

## 🌍 Environmental Impact

| Metric | Standard Cloud AI | Titli AI (Groq) |
|--------|-------------------|-----------------|
| Direct Water Usage | ~10ml – 25ml per prompt | Near 0ml |
| Cooling Method | Water-intensive towers | High-efficiency Air Cooling |
| Energy Efficiency | Standard GPU Power | 10x More Efficient |
| Carbon Footprint | Moderate | Minimal |

## 🔐 Security

- The Groq API key is stored in `.env.local` (gitignored)
- The key is only used server-side in the API route — never exposed to the client
- Chat history is stored locally in your browser's IndexedDB

## 🎁 Built With Love

This is a gift for someone who cares deeply about the environment and privacy. Every feature was designed with intention:
- No tracking, no analytics
- No data collection whatsoever
- Beautiful, calming design
- Respectful of the planet's resources

## 📝 License

MIT License - feel free to use and modify!

---

Made with 🌱 and 💚
