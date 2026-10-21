import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import StatsHeader from './components/StatsHeader';
import CodeInputForm from './components/CodeInputForm';
import ExplanationView from './components/ExplanationView';
import HistoryList from './components/HistoryList';
import { fetchExplanations, generateExplanation, removeExplanation } from './services/api';

function App() {
  const [explanations, setExplanations] = useState([]);
  const [activeExplanation, setActiveExplanation] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [serverError, setServerError] = useState('');
  const [statusNotification, setStatusNotification] = useState(null);

  // Load all saved explanations on component mount
  const loadExplanations = async () => {
    try {
      setLoadingHistory(true);
      setServerError('');
      const data = await fetchExplanations();
      setExplanations(data);
      // If there's at least one saved and none currently active, pick the newest one
      if (data.length > 0 && !activeExplanation) {
        setActiveExplanation(data[0]);
      }
    } catch (err) {
      console.error('Failed to load history:', err);
      setServerError('Could not connect to backend server. Make sure the backend server is running.');
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    loadExplanations();
  }, []);

  // Handle generating a new explanation
  const handleGenerate = async (codeData) => {
    try {
      setGenerating(true);
      setStatusNotification(null);
      const response = await generateExplanation(codeData);

      // Prepend to history list and set as current active explanation
      setExplanations((prev) => [response.explanation, ...prev]);
      setActiveExplanation(response.explanation);
      setStatusNotification({ type: 'success', text: 'Explanation generated & saved!' });

      // Auto-clear notification after 4s
      setTimeout(() => setStatusNotification(null), 4000);
    } catch (err) {
      console.error('Error generating explanation:', err);
      setStatusNotification({
        type: 'error',
        text: err.message || 'Failed to explain code. Check your Gemini API key in server/.env.'
      });
    } finally {
      setGenerating(false);
    }
  };

  // Handle deleting an explanation
  const handleDelete = async (id) => {
    try {
      await removeExplanation(id);
      setExplanations((prev) => prev.filter((item) => item._id !== id));

      // If active item was deleted, clear it or pick next
      if (activeExplanation && activeExplanation._id === id) {
        setActiveExplanation(null);
      }
      setStatusNotification({ type: 'success', text: 'Explanation deleted.' });
      setTimeout(() => setStatusNotification(null), 3000);
    } catch (err) {
      alert('Delete failed: ' + err.message);
    }
  };

  // Select an explanation to view
  const handleSelectExplanation = (item) => {
    setActiveExplanation(item);
    // Smooth scroll to top of view on smaller screens
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-layout">
        {serverError && (
          <div className="alert alert-error global-banner">
            <span>⚠️ {serverError}</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={loadExplanations}
            >
              Retry Connection
            </button>
          </div>
        )}

        {statusNotification && (
          <div className={`alert alert-${statusNotification.type} global-banner`}>
            <span>
              {statusNotification.type === 'success' ? '✅' : '⚠️'}{' '}
              {statusNotification.text}
            </span>
            <button
              type="button"
              className="btn-text"
              onClick={() => setStatusNotification(null)}
            >
              ✕
            </button>
          </div>
        )}

        <StatsHeader explanations={explanations} />

        <div className="workspace-grid">
          {/* Left Column: Code Editor & History Archive */}
          <div className="left-column">
            <CodeInputForm
              onGenerate={handleGenerate}
              loading={generating}
            />

            <HistoryList
              explanations={explanations}
              activeExplanation={activeExplanation}
              onSelect={handleSelectExplanation}
              onDelete={handleDelete}
              onRefresh={loadExplanations}
              loading={loadingHistory}
            />
          </div>

          {/* Right Column: AI Explanation View */}
          <div className="right-column">
            <ExplanationView
              explanation={activeExplanation}
              onDelete={handleDelete}
            />
          </div>
        </div>
      </main>

      <footer className="footer">
        <p>AI Code Explainer • Built with React, Node.js, Express, MongoDB & Google Gemini</p>
      </footer>
    </div>
  );
}

export default App;
