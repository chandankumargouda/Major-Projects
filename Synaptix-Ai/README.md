# 🤖 Synaptix AI
### Intelligent Multi-Agent AI Platform

Synaptix AI is an AI-powered multi-agent platform designed to bring multiple specialized AI capabilities into one unified workspace.

Instead of relying on a single AI workflow, Synaptix AI uses specialized agents to handle different tasks, including general conversations, web research, coding assistance, PDF generation, PowerPoint creation, and image generation.

The platform aims to make AI-powered productivity easier, faster, and more accessible.

## ✨ Key Features

### 1. AI Chat Assistant
- Intelligent conversational AI.
- Context-aware responses.
- Conversation history.
- Contextual memory for ongoing conversations.

### 2. AI Web Research
- Searches the web using Tavily.
- Retrieves relevant information.
- Generates research-based responses.
- Supports image retrieval through search results.

### 3. AI Coding Assistant
- Generates programming code.
- Explains programming concepts.
- Helps debug errors.
- Provides technical guidance.

### 4. AI PDF Generator
- Generates structured PDF documents.
- Creates formatted reports and documentation.
- Provides downloadable PDF files.

### 5. AI PowerPoint Generator
- Generates presentations based on user prompts.
- Creates structured slides.
- Supports presentation content, layouts, and downloadable PPTX files.

### 6. AI Image Generation & Editing
- Generates images from text descriptions.
- Supports image-based editing workflows where the configured image provider allows it.
- Accepts user image uploads for image-related tasks.

### 7. Multi-Agent Architecture
- Uses specialized AI agents for different tasks.
- Routes requests to appropriate agents.
- Uses LangGraph to organize agent workflows.

## 🧠 System Architecture

Synaptix AI follows a service-based architecture with a multi-agent processing workflow.

```text
             React Frontend
                   |
                   v
             API Gateway
                   |
          Authentication
                   |
         +---------+---------+
         |                   |
         v                   v
      Chat Service       Agent Service
         |                   |
         v                   v
       MongoDB          LangGraph Workflow
                             |
                  +----------+----------+
                  |          |          |
                  v          v          v
                 Chat      Search     Coding
                  |          |          |
                  +----------+----------+
                             |
                  +----------+----------+
                  |          |          |
                  v          v          v
                 PDF        PPT       Vision
                  |          |          |
                  +----------+----------+
                             |
                             v
                     AI Generated Output
                             |
                             v
                       Frontend UI
```

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| State Management | Redux Toolkit |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Caching & Memory | Redis |
| AI Orchestration | LangChain, LangGraph |
| Language Models | Groq, Google Gemini |
| Web Search | Tavily |
| Document Generation | PDF and PPTX generation libraries |
| Authentication | JWT, Cookie-based sessions |
| API Communication | Axios |
| Icons | Lucide React |

## 🏗️ Project Structure

```text
Synaptix-Ai/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── redux/
│   │   ├── features/
│   │   ├── pages/
│   │   └── utils/
│   └── package.json
│
├── backend/
│   ├── gateway/
│   └── services/
│       ├── auth/
│       ├── chat/
│       └── agent/
│           └── src/
│               ├── agents/
│               ├── config/
│               ├── graph/
│               ├── middleware/
│               ├── routes/
│               └── utils/
│
└── README.md
```

*This is a logical overview; your actual directory names and additional files may vary.*

## ⚙️ Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB
- Redis
- Groq API key
- Google Gemini API key
- Tavily API key
- Image generation provider credentials if image generation is enabled

### 1. Clone Repository

```bash
git clone https://github.com/chandankumargouda/Major-Projects.git
cd Major-Projects/Synaptix-Ai
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 3. Backend Setup

Install dependencies separately inside each backend service:

```bash
cd backend/gateway
npm install
```

Repeat for the authentication, chat, and agent services:

```bash
cd ../services/auth
npm install
```

```bash
cd ../chat
npm install
```

```bash
cd ../agent
npm install
```

Configure the `.env` files for the respective services before starting them.

### 4. Environment Configuration

The backend requires configuration for:

- Server ports.
- MongoDB connection strings.
- Redis connection.
- Authentication and session secrets.
- Groq API credentials.
- Google Gemini API credentials.
- Tavily API credentials.
- Image generation API credentials, if enabled.
- Internal service URLs.

Example configuration for the agent service:

```env
PORT=
GROQ_API_KEY=
GOOGLE_API_KEY=
TAVILY_API_KEY=
CHAT_SERVICE=
```

Use the actual environment variable names expected by each service.

**Important:** Never commit `.env` files or expose API credentials.

### 5. Start Services

Start the gateway, authentication service, chat service, and agent service using their configured npm scripts.

Keep the required backend services running while using the frontend.

## 🔄 Agent Workflow

When a user sends a request:

1. The frontend sends the request to the API Gateway.
2. The gateway handles authentication and request routing.
3. The Agent Service receives the request.
4. LangGraph routes it to the appropriate specialized agent.
5. The agent processes the request using its configured AI model or external service.
6. The result is returned to the frontend.
7. Conversation data is stored for future reference.

## 🚀 Future Enhancements

- Real-time collaborative AI workflows.
- More specialized AI agents.
- Improved multi-agent collaboration.
- Advanced document editing and formatting.
- Better image generation and editing capabilities.
- Streaming AI responses.
- Agent performance monitoring.

## 👨‍💻 Author

**Chandan Kumar Gouda**

GitHub: [@chandankumargouda](https://github.com/chandankumargouda)

---

*Synaptix AI – One Workspace. Multiple Intelligent Agents. Endless Possibilities.*
