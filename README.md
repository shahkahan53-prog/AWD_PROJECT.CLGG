# AI Code Explainer

A lightweight and beginner-friendly full-stack MERN (MongoDB, Express, React, Node.js) web application that explains code snippets line by line using Google Gemini AI.

---

## 🌟 Key Features

- **Multi-Language Support**: Explains code in JavaScript, Python, C++, Java, TypeScript, Go, Rust, SQL, HTML/CSS, and more.
- **Three Explanation Depths**:
  - 🌱 **Beginner Friendly**: Simple analogies, clear non-technical vocabulary, step-by-step walkthrough.
  - 🔍 **Line-by-Line Detailed**: In-depth syntax analysis, Big-O time and space complexity, and edge cases.
  - ⚡ **Quick Summary**: Fast 3-bullet point breakdown of purpose, logic, and inputs/outputs.
- **Powered by Gemini AI**: Integrates Google's fast and smart `gemini-1.5-flash` model.
- **Saved History**: Automatically archives explanations in MongoDB.
- **Search & Filter**: Find saved explanations by title, keyword, or language.
- **One-Click Copy**: Copy code or explanations directly to clipboard.
- **Zero Heavy Frameworks**: Built using pure React, Node.js, Express, MongoDB, and handcrafted responsive CSS.

---

## 🛠️ Tech Stack

- **Frontend**: React (pure React with hooks `useState`, `useEffect`, and native browser `fetch()`)
- **Styling**: Pure CSS (no Tailwind, Bootstrap, or heavy UI frameworks)
- **Backend**: Node.js & Express.js
- **Database**: MongoDB with Mongoose ODM
- **AI Service**: Google Gemini API via `@google/generative-ai`
- **Environment**: Dotenv for configuration

---

## 📁 Project Structure

```text
ai-code-explainer/
├── client/              # React frontend application
│   ├── public/          # Static HTML template
│   └── src/
│       ├── components/  # Modular React components
│       ├── services/    # API calls using fetch()
│       ├── App.css      # Pure CSS styles
│       ├── App.js       # Main application layout & state
│       └── index.js     # React entry point
│
├── server/              # Express backend server
│   ├── controllers/     # Controller logic & Gemini API integration
│   ├── models/          # Mongoose Explanation schema
│   ├── routes/          # Express REST API routes
│   ├── .env             # Environment variables
│   ├── .env.example     # Environment template
│   └── server.js        # Express server startup
│
├── docs/                # Comprehensive beginner documentation
│   ├── README.md        # Detailed overview & setup
│   ├── ARCHITECTURE.md  # System architecture & data flow
│   ├── FEATURES.md      # Feature breakdown
│   └── API.md           # Full REST API documentation
│
├── .gitignore
├── package.json         # Root scripts
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. Configure Server Environment Variables
Open `server/.env` and enter your MongoDB connection string and Gemini API Key:
```env
PORT=5002
MONGODB_URI=mongodb://127.0.0.1:27017/ai_code_explainer
GEMINI_API_KEY=your_gemini_api_key_here
```
*(You can get a free key at [Google AI Studio](https://aistudio.google.com/app/apikey))*

### 2. Install Dependencies

Install server dependencies:
```bash
cd server
npm install
```

Install client dependencies:
```bash
cd ../client
npm install
```

### 3. Start the Application

In terminal 1 (Backend):
```bash
cd server
npm start
```
*Server runs on `http://localhost:5002`.*

In terminal 2 (Frontend):
```bash
cd client
npm start
```
*Client runs on `http://localhost:3000`.*

---

## 📚 In-Depth Documentation

For step-by-step guides written in simple English, check out the `docs/` folder:
- [Overview & Getting Started](file:///e:/MERN_PROJECTS/ai-code-explainer/docs/README.md)
- [Architecture & Data Flow](file:///e:/MERN_PROJECTS/ai-code-explainer/docs/ARCHITECTURE.md)
- [Features Guide](file:///e:/MERN_PROJECTS/ai-code-explainer/docs/FEATURES.md)
- [REST API Reference](file:///e:/MERN_PROJECTS/ai-code-explainer/docs/API.md)

---

## 🔮 Future Improvements

- Dark / Light mode toggle.
- Code syntax highlighter toggle.
- Audio speech output to read explanations out loud.
