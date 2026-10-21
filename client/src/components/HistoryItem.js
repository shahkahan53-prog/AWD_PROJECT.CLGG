import React from 'react';

function HistoryItem({ item, isActive, onSelect, onDelete }) {
  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm(`Delete explanation "${item.title}"?`)) {
      onDelete(item._id);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric'
    });
  };

  // Truncate code preview to 2 lines
  const codePreview = item.codeSnippet
    ? item.codeSnippet.split('\n').slice(0, 2).join(' ').slice(0, 60)
    : '';

  return (
    <div
      className={`history-item-card ${isActive ? 'active' : ''}`}
      onClick={() => onSelect(item)}
    >
      <div className="history-item-header">
        <div className="history-tags">
          <span className="lang-badge-sm text-uppercase">{item.language}</span>
          <span className="history-date">{formatDate(item.createdAt)}</span>
        </div>
        <button
          type="button"
          className="history-delete-btn"
          onClick={handleDelete}
          title="Delete explanation"
        >
          ✕
        </button>
      </div>

      <h4 className="history-item-title">{item.title || 'Untitled Snippet'}</h4>
      <p className="history-code-preview">{codePreview}...</p>
    </div>
  );
}

export default HistoryItem;
