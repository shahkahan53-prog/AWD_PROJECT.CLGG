# AI Code Explainer - Documentation Overview

Welcome to the documentation for **AI Code Explainer**!

This project is a beginner-friendly full-stack **MERN** (MongoDB, Express, React, Node.js) web application that uses Google Gemini AI to analyze, deconstruct, and explain code snippets line by line.

---

## 📖 What Problem Does This Project Solve?

When learning to code, beginners often come across code snippets that look like a foreign language. Complex algorithms, built-in functions, or unfamiliar syntax can be intimidating.

**AI Code Explainer** acts as a 24/7 personal coding mentor:
- You paste any code snippet (in JavaScript, Python, C++, Java, etc.).
- You choose how deep you want the explanation (Beginner Friendly, Line-by-Line, or Quick Summary).
- Gemini AI breaks down the code into simple, bite-sized concepts.
- The explanation is saved to your MongoDB database so you can revisit and study it anytime.

---

## 👥 Who Can Use It?

- **Beginner Programmers**: To understand how loops, algorithms, functions, and logic work step by step.
- **Students & Interview Prep**: To review time and space complexity (Big-O notation) and edge cases.
- **Developers Switching Languages**: To quickly understand code written in a language they are not familiar with.

---

## 🚀 Main Features

1. **Multi-Language Support**: Explain snippets in JavaScript, Python, C++, Java, TypeScript, Go, Rust, SQL, and HTML/CSS.
2. **Three Explanation Modes**:
   - **Beginner Friendly**: Simple analogies, clear non-technical vocabulary, step-by-step walkthrough.
   - **Line-by-Line Detailed**: In-depth Big-O complexity, syntax breakdown, edge cases, and best practices.
   - **Quick Summary**: Concise 3-bullet point overview of inputs, logic, and outputs.
3. **Gemini AI Integration**: Uses Google's Gemini Flash models (`gemini-3.5-flash-lite` with automatic fallback).
4. **Persistent History**: Saves all explanations to MongoDB with date and language tags.
5. **Search & Filter**: Search past explanations by title or language.
6. **One-Click Copy**: Copy explanations or submitted code to your clipboard.
7. **Clean Developer UI**: Split-view layout with dark code blocks and readable formatted explanations.

---

## 🛠️ Technologies Used

- **Frontend**: React.js (pure React using `useState`, `useEffect`, and native browser `fetch()`).
- **Styling**: Plain CSS (responsive Flexbox and CSS Grid, no external CSS frameworks).
- **Backend**: Node.js and Express.js (REST API).
- **Database**: MongoDB with Mongoose ODM.
- **AI Service**: Google Gemini API (`@google/generative-ai`).

---

## 📂 Project Structure

```text
ai-code-explainer/
├── client/              # React frontend
│   ├── public/          # HTML template
│   └── src/
│       ├── components/  # Reusable UI components
│       │   ├── Navbar.js
│       │   ├── StatsHeader.js
│       │   ├── CodeInputForm.js
│       │   ├── ExplanationView.js
│       │   ├── HistoryList.js
│       │   └── HistoryItem.js
│       ├── services/    # API calls using fetch()
│       ├── App.css      # Pure CSS stylesheet
│       ├── App.js       # Main application state & layout
│       └── index.js     # React root mount
│
├── server/              # Node / Express backend
│   ├── controllers/     # Business logic & Gemini API calls
│   ├── models/          # Mongoose Explanation schema
│   ├── routes/          # Express REST API routes
│   ├── .env             # Port, MongoDB URI & Gemini API Key
│   └── server.js        # Express server startup
│
├── docs/                # Beginner documentation
│   ├── README.md        # Overview & introduction
│   ├── ARCHITECTURE.md  # Data flow & architecture explanation
│   ├── FEATURES.md      # Feature breakdown
│   └── API.md           # API endpoints reference
│
├── .gitignore
├── package.json         # Root scripts
└── README.md            # Quick start guide
```

---

## ⚙️ How to Install and Run Locally

### Prerequisites
1. [Node.js](https://nodejs.org/) (version 16 or newer)
2. [MongoDB](https://www.mongodb.com/) (running locally or MongoDB Atlas connection string)
3. A free [Google Gemini API Key](https://aistudio.google.com/app/apikey)

### Step 1: Configure Environment Variables
Inside `server/.env`:
```env
PORT=5002
MONGODB_URI=mongodb://127.0.0.1:27017/ai_code_explainer
GEMINI_API_KEY=your_gemini_api_key_here
```
*(You can also use `MONGO_URI` for MongoDB Atlas)*

### Step 2: Install Dependencies
Open terminal in `ai-code-explainer`:
```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### Step 3: Run the Application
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
*React app will open at `http://localhost:3000`.*
