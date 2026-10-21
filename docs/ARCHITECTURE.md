# Architecture and Data Flow

This document explains how **AI Code Explainer** works behind the scenes in very simple, beginner-friendly English.

---

## 🏗️ High-Level System Architecture

```text
               USER
                 │
                 ▼
         React UI (Client)
         [ localhost:3000 ]
                 │
                 │ fetch() HTTP Requests
                 ▼
      Express.js / Node Server
         [ localhost:5002 ]
         │               │
         │ Mongoose      │ Google SDK
         ▼               ▼
      MongoDB       Google Gemini AI
      Database       (gemini-1.5-flash)
```

---

## 🧩 Role of Each Component

### 1. React (Frontend)
- Renders the interactive code editor, language selector, and mode options.
- Displays the structured explanation formatted with headers, bold text, and code blocks.
- Manages state (active explanation, history list, loading indicators) using React's `useState` and `useEffect`.
- Uses standard browser `fetch()` to talk to the Express backend.

### 2. Node.js & Express.js (Backend)
- Acts as a secure intermediary between the browser, MongoDB, and the Gemini AI API.
- Protects your `GEMINI_API_KEY` so it is never exposed in the browser.
- Defines REST endpoints:
  - `POST /api/explain`: Receives code, calls Gemini, and saves result.
  - `GET /api/explain`: Fetches explanation history.
  - `DELETE /api/explain/:id`: Removes an explanation.

### 3. Google Gemini AI Service
- Receives the custom prompt engineered by the backend.
- Reads the snippet and target mode (e.g. beginner or detailed).
- Generates a clear, educational explanation.

### 4. Mongoose & MongoDB (Database)
- Stores saved explanations permanently.
- Allows users to review previous lessons even after closing the browser or restarting the computer.

---

## 🔄 Step-by-Step Data Flow: Generating an Explanation

Here is the exact journey of a request when you click **"Explain Code"**:

```text
1. User enters code in React CodeInputForm and clicks "Explain Code"
   ↓
2. React's fetch() sends a POST request with JSON to:
   http://localhost:5002/api/explain
   ↓
3. Express server receives the request and passes it to explainController.js
   ↓
4. Controller builds an educational prompt tailored for the chosen mode
   (Beginner, Line-by-Line, or Summary)
   ↓
5. Controller sends the prompt to Google Gemini AI via @google/generative-ai
   ↓
6. Gemini AI returns the formatted explanation text
   ↓
7. Controller creates a new Explanation document via Mongoose
   and saves it into MongoDB
   ↓
8. Server sends back HTTP 201 Created with the saved Explanation document
   ↓
9. React updates its state: adds the new explanation to the history list
   and displays the full explanation in the right-hand view!
```

---

## 📁 Key Folders Explained

- **`client/src/components/`**: Modular React components (`CodeInputForm`, `ExplanationView`, `HistoryList`, `HistoryItem`, `StatsHeader`, `Navbar`).
- **`client/src/services/api.js`**: Pure JavaScript functions that make HTTP requests to the backend using `fetch()`.
- **`server/models/Explanation.js`**: Defines the data shape for stored explanations in MongoDB.
- **`server/controllers/explainController.js`**: Contains the logic that connects to Gemini and coordinates database saves.
- **`server/routes/explainRoutes.js`**: Connects HTTP paths to controller functions.
