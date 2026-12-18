import React, { useState } from 'react';
import HistoryItem from './HistoryItem';

function HistoryList({ explanations, activeExplanation, onSelect, onDelete, onRefresh, loading }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('all');

  const safeExplanations = Array.isArray(explanations) ? explanations : [];

  // Collect unique languages in history
  const languagesInHistory = [
    'all',
    ...Array.from(new Set(safeExplanations.map((e) => (e.language || 'other').toLowerCase())))
  ];

  // Automatically fall back to 'all' if the filtered language no longer exists in history
  const activeLanguage = languagesInHistory.includes(selectedLanguage) ? selectedLanguage : 'all';

  // Filter explanations based on search term and selected language
  const filteredList = safeExplanations.filter((item) => {
    const query = searchQuery.toLowerCase();
    const title = (item.title || '').toLowerCase();
    const language = (item.language || 'other').toLowerCase();
    const codeSnippet = (item.codeSnippet || '').toLowerCase();

    const matchesSearch =
      title.includes(query) || language.includes(query) || codeSnippet.includes(query);

    const matchesLang =
      activeLanguage === 'all' || language === activeLanguage;

    return matchesSearch && matchesLang;
  });

  return (
    <div className="card history-card">
      <div className="history-header-top">
        <div>
          <h3 className="card-title">Explanation History</h3>
          <p className="card-description">
            Access and review your saved explanations anytime.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="btn btn-secondary btn-sm"
          title="Refresh history from database"
        >
          🔄 Refresh
        </button>
      </div>

      {safeExplanations.length > 0 && (
        <>
          <div className="search-box-wrapper">
            <input
              type="text"
              className="form-input search-input"
              placeholder="🔍 Search history by title or code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {languagesInHistory.length > 2 && (
            <div className="filter-pills">
              {languagesInHistory.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  className={`filter-pill text-capitalize ${activeLanguage === lang ? 'active' : ''}`}
                  onClick={() => setSelectedLanguage(lang)}
                >
                  {lang}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {loading ? (
        <div className="history-state-box">
          <div className="spinner-sm"></div>
          <p>Loading history...</p>
        </div>
      ) : safeExplanations.length === 0 ? (
        <div className="history-state-box">
          <span className="empty-icon-sm">🗂️</span>
          <p>No explanations saved yet.</p>
          <small>Submit a snippet to build your learning library!</small>
        </div>
      ) : filteredList.length === 0 ? (
        <div className="history-state-box">
          <span className="empty-icon-sm">🔍</span>
          <p>No matching explanations found.</p>
          <small>Try clearing your search query or language filter.</small>
        </div>
      ) : (
        <div className="history-items-container">
          {filteredList.map((item) => (
            <HistoryItem
              key={item._id}
              item={item}
              isActive={activeExplanation && activeExplanation._id === item._id}
              onSelect={onSelect}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default HistoryList;
