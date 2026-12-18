import React, { useState } from 'react';

// Simple markdown formatter to display Gemini's output cleanly without bulky markdown libraries
function SimpleMarkdownRenderer({ text }) {
  if (!text) return null;

  const lines = text.split('\n');
  const elements = [];
  let inCodeBlock = false;
  let codeBlockLines = [];

  lines.forEach((line, index) => {
    // Handle triple-backtick code blocks
    if (line.trim().startsWith('```')) {
      if (inCodeBlock) {
        elements.push(
          <pre key={`code-${index}`} className="explanation-pre">
            <code>{codeBlockLines.join('\n')}</code>
          </pre>
        );
        codeBlockLines = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      return;
    }

    if (inCodeBlock) {
      codeBlockLines.push(line);
      return;
    }

    // Handle Headers (###, ##, #)
    if (line.startsWith('### ')) {
      elements.push(<h4 key={`h4-${index}`} className="exp-h4">{line.replace('### ', '')}</h4>);
    } else if (line.startsWith('## ')) {
      elements.push(<h3 key={`h3-${index}`} className="exp-h3">{line.replace('## ', '')}</h3>);
    } else if (line.startsWith('# ')) {
      elements.push(<h2 key={`h2-${index}`} className="exp-h2">{line.replace('# ', '')}</h2>);
    }
    // Handle unordered bullet list
    else if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
      const cleanLine = line.trim().substring(2);
      elements.push(
        <li key={`li-${index}`} className="exp-li">
          {formatInline(cleanLine)}
        </li>
      );
    }
    // Handle numbered list
    else if (/^\d+\.\s/.test(line.trim())) {
      elements.push(
        <li key={`num-${index}`} className="exp-num-li">
          {formatInline(line.trim())}
        </li>
      );
    }
    // Empty line
    else if (!line.trim()) {
      elements.push(<div key={`space-${index}`} className="exp-space" />);
    }
    // Normal paragraph
    else {
      elements.push(
        <p key={`p-${index}`} className="exp-p">
          {formatInline(line)}
        </p>
      );
    }
  });

  // Flush unclosed fenced code block if Gemini output ended mid-block
  if (inCodeBlock && codeBlockLines.length > 0) {
    elements.push(
      <pre key="code-unclosed" className="explanation-pre">
        <code>{codeBlockLines.join('\n')}</code>
      </pre>
    );
  }

  return <div className="formatted-explanation">{elements}</div>;
}

// Copy helper with fallback when navigator.clipboard is unavailable (e.g., non-HTTPS origins)
function copyTextSafely(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  fallbackCopy(text);
  return Promise.resolve();
}

function fallbackCopy(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand('copy');
  } finally {
    document.body.removeChild(textarea);
  }
}

// Inline formatter for bold (**text**) and code (`text`)
function formatInline(text) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={i} className="inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="inline-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function ExplanationView({ explanation, onDelete }) {
  const [copiedExplanation, setCopiedExplanation] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [showRawCode, setShowRawCode] = useState(true);

  if (!explanation) {
    return (
      <div className="card explanation-card empty-view">
        <div className="empty-state-icon">💡</div>
        <h3>No Explanation Selected</h3>
        <p>
          Submit a code snippet using the editor on the left or select a previously saved
          explanation from your history below.
        </p>
      </div>
    );
  }

  const handleCopyExplanation = () => {
    copyTextSafely(explanation.explanationText || '');
    setCopiedExplanation(true);
    setTimeout(() => setCopiedExplanation(false), 2000);
  };

  const handleCopyCode = () => {
    copyTextSafely(explanation.codeSnippet || '');
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="card explanation-card">
      <div className="explanation-header">
        <div>
          <div className="badges-row">
            <span className="lang-badge text-uppercase">{explanation.language}</span>
            <span className="mode-badge">{explanation.explanationMode} mode</span>
            <span className="date-meta">{formatDate(explanation.createdAt)}</span>
          </div>
          <h2 className="explanation-title">{explanation.title}</h2>
        </div>

        <div className="action-buttons">
          <button
            onClick={handleCopyExplanation}
            className={`btn btn-secondary btn-sm ${copiedExplanation ? 'btn-success' : ''}`}
          >
            {copiedExplanation ? '✓ Copied' : '📋 Copy Explanation'}
          </button>
          {onDelete && explanation._id && (
            <button
              onClick={() => onDelete(explanation._id)}
              className="btn btn-danger-outline btn-sm"
              title="Delete this explanation from history"
            >
              🗑️ Delete
            </button>
          )}
        </div>
      </div>

      {/* Code Snippet Section */}
      <div className="snippet-preview-box">
        <div className="snippet-header">
          <span className="snippet-label">Submitted Code</span>
          <div className="snippet-actions">
            <button
              type="button"
              className="btn-text btn-xs"
              onClick={() => setShowRawCode(!showRawCode)}
            >
              {showRawCode ? 'Collapse' : 'Expand'}
            </button>
            <button
              type="button"
              className="btn-text btn-xs"
              onClick={handleCopyCode}
            >
              {copiedCode ? '✓ Copied' : 'Copy Code'}
            </button>
          </div>
        </div>

        {showRawCode && (
          <pre className="snippet-pre">
            <code>{explanation.codeSnippet}</code>
          </pre>
        )}
      </div>

      {/* Explanation Content */}
      <div className="explanation-body">
        <h3 className="section-subtitle">AI Analysis</h3>
        <SimpleMarkdownRenderer text={explanation.explanationText} />
      </div>
    </div>
  );
}

export default ExplanationView;
