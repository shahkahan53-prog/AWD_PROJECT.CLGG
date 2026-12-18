import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  const notificationTimerRef = useRef(null);

  const showNotification = useCallback((notification, durationMs = 0) => {
    if (notificationTimerRef.current) {
      clearTimeout(notificationTimerRef.current);
      notificationTimerRef.current = null;
    }

    setStatusNotification(notification);

    if (durationMs > 0) {
      notificationTimerRef.current = setTimeout(() => {
        setStatusNotification(null);
        notificationTimerRef.current = null;
      }, durationMs);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (notificationTimerRef.current) {
        clearTimeout(notificationTimerRef.current);
      }
    };
  }, []);

  // Load all saved explanations on component mount
  const loadExplanations = useCallback(async () => {
    try {
      setLoadingHistory(true);
      setServerError('');
      const data = await fetchExplanations();
      const safeData = Array.isArray(data) ? data : [];
      setExplanations(safeData);
      // Keep current active item if it still exists, otherwise pick newest
      setActiveExplanation((prev) => {
        if (prev && safeData.some((item) => item._id === prev._id)) {
          return prev;
        }
        return safeData.length > 0 ? safeData[0] : null;
      });
    } catch (err) {
      console.error('Failed to load history:', err);
      setServerError('Could not connect to backend server. Make sure the backend server is running.');
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    loadExplanations();
  }, [loadExplanations]);

  // Handle generating a new explanation
  const handleGenerate = async (codeData) => {
    try {
      setGenerating(true);
      showNotification(null);
      const response = await generateExplanation(codeData);

      // Prepend to history list and set as current active explanation
      setExplanations((prev) => [response.explanation, ...prev]);
      setActiveExplanation(response.explanation);
      showNotification({ type: 'success', text: 'Explanation generated & saved!' }, 4000);
    } catch (err) {
      console.error('Error generating explanation:', err);
      showNotification({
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
      setExplanations((prev) => {
        const remaining = prev.filter((item) => item._id !== id);
        setActiveExplanation((current) => {
          if (current && current._id === id) {
            return remaining.length > 0 ? remaining[0] : null;
          }
          return current;
        });
        return remaining;
      });

      showNotification({ type: 'success', text: 'Explanation deleted.' }, 3000);
    } catch (err) {
      showNotification({ type: 'error', text: `Delete failed: ${err.message}` });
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
              onClick={() => showNotification(null)}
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
