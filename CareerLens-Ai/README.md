# 🎯 CareerLens AI
### Retrieval-Augmented Generation Based Career Intelligence and Adaptive AI Interview System

CareerLens AI is an AI-powered career intelligence platform designed to help students and job seekers understand their career readiness, identify skill gaps, and prepare effectively for job opportunities.

The platform analyzes resumes, personal descriptions, and job descriptions using AI and Retrieval-Augmented Generation (RAG) to provide personalized career insights.

## ✨ Key Features

### 1. AI Resume Analysis
- Extracts and analyzes resume content.
- Evaluates resume quality and relevance.
- Provides an overall resume score.
- Identifies missing and relevant skills.

### 2. Job Description Matching
- Compares resumes with job descriptions.
- Identifies matching and missing competencies.
- Evaluates job compatibility using semantic analysis.

### 3. Skill Gap Analysis
- Identifies skills required for a particular job.
- Highlights missing technical competencies.
- Provides recommendations for improvement.

### 4. AI Interview Preparation
- Generates technical interview questions.
- Generates behavioral interview questions.
- Provides personalized preparation plans.

### 5. Adaptive AI Mock Interview
- Simulates an AI-powered interview.
- Generates questions based on the candidate's profile.
- Supports adaptive interview preparation.

### 6. Resume Optimization
- Helps generate job-oriented resume content.
- Provides recommendations to improve resume relevance.

## 🧠 How It Works

CareerLens AI follows a Retrieval-Augmented Generation workflow.

```text
        User Input
            |
            v
    Resume & Job Description
            |
            v
       Text Extraction
            |
            v
    Semantic Embeddings
            |
            v
      Vector Retrieval
            |
            v
       RAG Pipeline
            |
            v
       LLM Processing
            |
            v
    Career Intelligence
            |
     +------+------+
     |      |      |
   Resume  Skill  Interview
   Score   Gaps   Preparation
     |      |      |
     +------+------+
            |
            v
      Personalized Results
```

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, Tailwind CSS, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| AI Integration | Google Gemini / Mistral |
| AI Architecture | Retrieval-Augmented Generation |
| Embeddings | Semantic Embeddings |
| Retrieval | Vector Search |
| Document Processing | PDF Parsing |
| Authentication | JWT, bcryptjs |
| Other Tools | Git, GitHub, VS Code |

*The actual AI provider depends on the configured model and API credentials.*

## 📂 Project Structure

```text
CareerLens-Ai/
│
├── Backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   └── server.js
│
├── Frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

*Folder names may differ slightly depending on the current project structure.*

## ⚙️ Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB
- AI provider API key

### 1. Clone the repository

```bash
git clone https://github.com/chandankumargouda/Major-Projects.git
cd Major-Projects/CareerLens-Ai
```

### 2. Backend Setup

```bash
cd Backend
npm install
```

Configure your backend `.env` file with the required database connection, authentication secrets, and AI provider credentials.

### 3. Frontend Setup

Open another terminal:

```bash
cd Frontend
npm install
npm run dev
```

### 4. Start Backend

Use the backend start command defined in its `package.json`, for example:

```bash
npm run dev
```

## 🔐 Environment Variables

Configure the variables required by your backend, such as:

```env
PORT=
MONGO_URI=
JWT_SECRET=
GOOGLE_API_KEY=
```

Never upload actual API keys, passwords, or `.env` files to GitHub.

## 🚀 Future Scope

- Integration with additional AI models.
- Improved semantic retrieval and career recommendations.
- More advanced adaptive interview evaluation.
- Personalized learning roadmaps.
- Support for additional resume formats.

## 👨‍💻 Author

**Chandan Kumar Gouda**

GitHub: [@chandankumargouda](https://github.com/chandankumargouda)

---

*CareerLens AI – Making career preparation smarter with Artificial Intelligence.*
