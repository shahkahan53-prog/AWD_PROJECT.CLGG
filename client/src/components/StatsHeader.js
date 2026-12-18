import React from 'react';

function StatsHeader({ explanations }) {
  const safeExplanations = Array.isArray(explanations) ? explanations : [];
  const totalCount = safeExplanations.length;

  // Calculate unique languages and most frequent language
  const languageCounts = {};
  safeExplanations.forEach((item) => {
    const lang = item.language || 'other';
    languageCounts[lang] = (languageCounts[lang] || 0) + 1;
  });

  let topLanguage = 'None';
  let maxCount = 0;
  Object.keys(languageCounts).forEach((lang) => {
    if (languageCounts[lang] > maxCount) {
      maxCount = languageCounts[lang];
      topLanguage = lang;
    }
  });

  const uniqueLanguagesCount = Object.keys(languageCounts).length;

  return (
    <section className="stats-row">
      <div className="stat-pill">
        <span className="stat-pill-icon">📚</span>
        <span className="stat-pill-label">Saved Explanations:</span>
        <strong className="stat-pill-value">{totalCount}</strong>
      </div>

      <div className="stat-pill">
        <span className="stat-pill-icon">💻</span>
        <span className="stat-pill-label">Languages Studied:</span>
        <strong className="stat-pill-value">{uniqueLanguagesCount}</strong>
      </div>

      <div className="stat-pill">
        <span className="stat-pill-icon">🏆</span>
        <span className="stat-pill-label">Favorite Language:</span>
        <strong className="stat-pill-value text-capitalize">
          {topLanguage !== 'None' ? `${topLanguage} (${maxCount})` : 'None yet'}
        </strong>
      </div>
    </section>
  );
}

export default StatsHeader;
