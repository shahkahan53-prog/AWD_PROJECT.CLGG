import React, { useState } from 'react';

// Sample snippets for quick testing
const SAMPLE_SNIPPETS = {
  javascript: {
    title: 'Array Reduce Sum & Average',
    code: `const scores = [88, 92, 79, 95, 84];

// Calculate total sum using reduce
const totalScore = scores.reduce((accumulator, current) => {
  return accumulator + current;
}, 0);

const averageScore = totalScore / scores.length;
console.log('Average:', averageScore);`
  },
  python: {
    title: 'Recursive Fibonacci Function',
    code: `def fibonacci(n, memo={}):
    if n in memo:
        return memo[n]
    if n <= 1:
        return n
    memo[n] = fibonacci(n - 1, memo) + fibonacci(n - 2, memo)
    return memo[n]

print([fibonacci(i) for i in range(10)])`
  },
  cpp: {
    title: 'Two Pointers Palindrome Check',
    code: `#include <iostream>
#include <string>

bool isPalindrome(const std::string& s) {
    int left = 0;
    int right = s.length() - 1;
    while (left < right) {
        if (s[left] != s[right]) return false;
        left++;
        right--;
    }
    return true;
}`
  }
};

function CodeInputForm({ onGenerate, loading }) {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [mode, setMode] = useState('beginner');
  const [title, setTitle] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!code.trim()) {
      setErrorMessage('Please paste or write some code to explain.');
      return;
    }

    onGenerate({
      code: code.trim(),
      language,
      mode,
      title: title.trim() || undefined
    });
  };

  const handleLoadSample = (langKey) => {
    const sample = SAMPLE_SNIPPETS[langKey];
    if (sample) {
      setLanguage(langKey);
      setTitle(sample.title);
      setCode(sample.code);
      setErrorMessage('');
    }
  };

  const handleClear = () => {
    setCode('');
    setTitle('');
    setErrorMessage('');
  };

  return (
    <div className="card editor-card">
      <div className="card-header">
        <h2 className="card-title">Input Code Snippet</h2>
        <div className="sample-buttons">
          <span className="sample-label">Try sample:</span>
          <button
            type="button"
            className="btn-text"
            onClick={() => handleLoadSample('javascript')}
          >
            JS Reduce
          </button>
          <button
            type="button"
            className="btn-text"
            onClick={() => handleLoadSample('python')}
          >
            Python Memo
          </button>
          <button
            type="button"
            className="btn-text"
            onClick={() => handleLoadSample('cpp')}
          >
            C++ Pointers
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="alert alert-error">
          <span>⚠️ {errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="editor-form">
        <div className="form-row">
          <div className="form-group flex-1">
            <label htmlFor="languageSelect" className="form-label">
              Programming Language
            </label>
            <select
              id="languageSelect"
              className="form-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              disabled={loading}
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="cpp">C++</option>
              <option value="java">Java</option>
              <option value="typescript">TypeScript</option>
              <option value="csharp">C#</option>
              <option value="go">Go</option>
              <option value="rust">Rust</option>
              <option value="sql">SQL</option>
              <option value="html">HTML / CSS</option>
              <option value="php">PHP</option>
            </select>
          </div>

          <div className="form-group flex-1">
            <label htmlFor="snippetTitle" className="form-label">
              Snippet Title <span className="optional">(optional)</span>
            </label>
            <input
              id="snippetTitle"
              type="text"
              className="form-input"
              placeholder="e.g. Binary Search Function"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Explanation Depth</label>
          <div className="mode-selector">
            <label className={`mode-option ${mode === 'beginner' ? 'active' : ''}`}>
              <input
                type="radio"
                name="explanationMode"
                value="beginner"
                checked={mode === 'beginner'}
                onChange={() => setMode('beginner')}
                disabled={loading}
              />
              <span className="mode-name">🌱 Beginner Friendly</span>
              <span className="mode-desc">Simple words, analogies, step-by-step</span>
            </label>

            <label className={`mode-option ${mode === 'detailed' ? 'active' : ''}`}>
              <input
                type="radio"
                name="explanationMode"
                value="detailed"
                checked={mode === 'detailed'}
                onChange={() => setMode('detailed')}
                disabled={loading}
              />
              <span className="mode-name">🔍 Line-by-Line</span>
              <span className="mode-desc">Deep technical Big-O & syntax breakdown</span>
            </label>

            <label className={`mode-option ${mode === 'summary' ? 'active' : ''}`}>
              <input
                type="radio"
                name="explanationMode"
                value="summary"
                checked={mode === 'summary'}
                onChange={() => setMode('summary')}
                disabled={loading}
              />
              <span className="mode-name">⚡ Quick Summary</span>
              <span className="mode-desc">Fast 3-point overview of inputs & outputs</span>
            </label>
          </div>
        </div>

        <div className="form-group">
          <div className="textarea-header">
            <label htmlFor="codeInput" className="form-label">
              Code <span className="required">*</span>
            </label>
            {code && (
              <button
                type="button"
                onClick={handleClear}
                className="btn-text text-danger"
                disabled={loading}
              >
                Clear
              </button>
            )}
          </div>
          <textarea
            id="codeInput"
            className="code-textarea"
            placeholder="// Paste your code here..."
            rows={12}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={loading}
            spellCheck="false"
          />
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={loading}
          >
            {loading ? (
              <span className="btn-loading-content">
                <span className="spinner-sm"></span> Explaining with Gemini...
              </span>
            ) : (
              '✨ Explain Code'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CodeInputForm;
