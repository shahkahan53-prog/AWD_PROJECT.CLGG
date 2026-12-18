# Features Guide

This document breaks down each major feature in **AI Code Explainer**, explaining how it works on the frontend, backend, and database.

---

## 1. Code Input & Language Selection

**What it does:**
Allows users to input code snippets in any popular programming language (JavaScript, Python, C++, Java, TypeScript, Go, Rust, SQL, HTML/CSS, PHP, C#).

**How it works:**
- The user can type code, paste code, or click one of the quick sample buttons (JS Reduce, Python Memo, C++ Pointers).
- A language dropdown tells the AI model what language syntax to expect.
- An optional title lets users label their snippet (e.g. "Binary Search Implementation").

- **Frontend**: Handled in `client/src/components/CodeInputForm.js`.
- **Backend**: Validates that `code` is not empty in `server/controllers/explainController.js`.
- **Database**: Saved in the `codeSnippet` and `language` fields of the `Explanation` model.

---

## 2. Explanation Depth Modes

**What it does:**
Gives the user three tailored ways to understand their code:

1. **🌱 Beginner Friendly**: Focuses on simple everyday analogies, step-by-step plain-English explanations, and key conceptual definitions.
2. **🔍 Line-by-Line Detailed**: Technical walkthrough of syntax and logic, Big-O time and space complexity, edge cases, and best practice optimizations.
3. **⚡ Quick Summary**: A concise 3-bullet point executive summary covering purpose, mechanisms, and inputs/outputs.

**How it works:**
The controller modifies the AI system instructions depending on the selected mode, ensuring Gemini formats the output specifically for the user's current learning goal.

- **Frontend**: Radio selector in `CodeInputForm.js`.
- **Backend**: `buildPrompt()` in `explainController.js`.
- **Database**: Saved in the `explanationMode` field.

---

## 3. Gemini AI Code Analysis

**What it does:**
Generates intelligent, structured explanations powered by Google's Gemini Flash models with automatic fallback.

**How it works:**
The backend uses `@google/generative-ai` with your private `GEMINI_API_KEY`. It passes the engineered prompt to Gemini, receives the text response, and returns it to the client.

- **Frontend**: Displays loading spinner during generation.
- **Backend**: `explainCode()` in `explainController.js`.
- **Database**: Saved in the `explanationText` field.

---

## 4. Explanation History & Archive

**What it does:**
Automatically stores every generated explanation in MongoDB so users build a personal library of explained code.

**How it works:**
On first load, `useEffect` calls `GET /api/explain` to fetch all past explanations sorted by newest first. Users can click any past explanation in the sidebar to review it.

- **Frontend**: Handled in `client/src/components/HistoryList.js` and `HistoryItem.js`.
- **Backend**: Handled by `GET /api/explain`.
- **Database**: Queries `Explanation.find().sort({ createdAt: -1 })`.

---

## 5. History Search & Language Filtering

**What it does:**
Enables users to quickly find a past explanation by typing in the search box or filtering by language pill (e.g. JavaScript, Python).

**How it works:**
React filters the in-memory array in real time as the user types without making extra database calls.

- **Frontend**: Handled in `HistoryList.js`.
- **Backend**: None (client-side filtering).
- **Database**: None.

---

## 6. One-Click Copy Actions

**What it does:**
Allows users to copy either the submitted code or the full explanation text with one click.

**How it works:**
Uses the browser's `navigator.clipboard.writeText()` API and temporarily flips button labels to "✓ Copied" for 2 seconds.

- **Frontend**: Handled in `ExplanationView.js`.
- **Backend**: None.
- **Database**: None.

---

## 7. Deleting Explanations

**What it does:**
Allows users to delete explanations they no longer need.

**How it works:**
Clicking the delete icon displays a browser confirmation prompt. If confirmed, a `DELETE` request is sent to `/api/explain/:id`, and the document is removed from MongoDB and React state.

- **Frontend**: Handled in `HistoryItem.js` and `ExplanationView.js`.
- **Backend**: Handled by `DELETE /api/explain/:id`.
- **Database**: Removes document with `Explanation.findByIdAndDelete(id)`.
