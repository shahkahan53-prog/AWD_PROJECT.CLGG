import React, { useState } from 'react';
import HistoryItem from './HistoryItem';

function HistoryList({ explanations, activeExplanation, onSelect, onDelete, onRefresh, loading }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('all');

  // Collect unique languages in history
  const languagesInHistory = ['all', ...Array.from(new Set(explanations.map((e) => e.language.toLowerCase())))];

  // Filter explanations based on search term and selected language
  const filteredList = explanations.filter((item) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.language.toLowerCase().includes(query) ||
      item.codeSnippet.toLowerCase().includes(query);

    const matchesLang =
      selectedLanguage === 'all' || item.language.toLowerCase() === selectedLanguage;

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

      {explanations.length > 0 && (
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
                  className={`filter-pill text-capitalize ${selectedLanguage === lang ? 'active' : ''}`}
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
      ) : explanations.length === 0 ? (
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
