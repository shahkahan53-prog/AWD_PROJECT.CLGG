# REST API Reference

This document provides a reference for all backend API endpoints in **AI Code Explainer**.

Base URL: `http://localhost:5002`

---

## 1. Explain Code & Save

Sends code to Google Gemini AI, generates an explanation, and saves the result to MongoDB.

- **Method**: `POST`
- **Endpoint**: `/api/explain`
- **Headers**: `Content-Type: application/json`

### Request Body
```json
{
  "code": "const sum = (a, b) => a + b;",
  "language": "javascript",
  "mode": "beginner",
  "title": "Arrow Function Addition"
}
```

- `code` *(required)*: Code snippet to be explained.
- `language` *(optional, default: "javascript")*: Programming language.
- `mode` *(optional, default: "beginner")*: `"beginner"`, `"detailed"`, or `"summary"`.
- `title` *(optional)*: Custom title.

### Response (201 Created)
```json
{
  "message": "Explanation generated successfully!",
  "explanation": {
    "_id": "66df2891a32f9104b2c89e1a",
    "title": "Arrow Function Addition",
    "language": "javascript",
    "codeSnippet": "const sum = (a, b) => a + b;",
    "explanationMode": "beginner",
    "explanationText": "### Plain-English Summary\nThis code creates a mini-calculator function...",
    "createdAt": "2026-09-10T14:45:00.000Z"
  }
}
```

### Error Responses
- **400 Bad Request**: When `code` is empty or missing.
- **500 Internal Server Error**: When `GEMINI_API_KEY` is missing in `server/.env`.
- **401 Unauthorized**: When `GEMINI_API_KEY` is invalid.
- **429 Too Many Requests**: When Gemini quota is exceeded.

---

## 2. Get All Saved Explanations

Retrieves all saved explanations sorted by newest first.

- **Method**: `GET`
- **Endpoint**: `/api/explain`
- **Request Body**: None

### Response (200 OK)
```json
[
  {
    "_id": "66df2891a32f9104b2c89e1a",
    "title": "Arrow Function Addition",
    "language": "javascript",
    "codeSnippet": "const sum = (a, b) => a + b;",
    "explanationMode": "beginner",
    "explanationText": "...",
    "createdAt": "2026-09-10T14:45:00.000Z"
  }
]
```

---

## 3. Get Explanation by ID

Retrieves a single explanation by its MongoDB ID.

- **Method**: `GET`
- **Endpoint**: `/api/explain/:id`
- **Request Body**: None

### Response (200 OK)
```json
{
  "_id": "66df2891a32f9104b2c89e1a",
  "title": "Arrow Function Addition",
  "language": "javascript",
  "codeSnippet": "const sum = (a, b) => a + b;",
  "explanationMode": "beginner",
  "explanationText": "...",
  "createdAt": "2026-09-10T14:45:00.000Z"
}
```

### Error Response
- **404 Not Found**: If the ID does not exist.

---

## 4. Delete Explanation by ID

Deletes an explanation record from MongoDB.

- **Method**: `DELETE`
- **Endpoint**: `/api/explain/:id`
- **Request Body**: None

### Response (200 OK)
```json
{
  "message": "Explanation deleted successfully.",
  "id": "66df2891a32f9104b2c89e1a"
}
```

### Error Response
- **404 Not Found**: If no explanation exists with the specified ID.
