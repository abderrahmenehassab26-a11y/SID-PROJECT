import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  generateLevelTest,
  evaluateLevelTest,
  hasConfiguredGeminiKey,
  getSavedGeminiKey,
  saveGeminiKey,
} from '../../services/geminiTestService';
import './AITest.css';

const TARGET_LANGUAGES = [
  { id: 'French', label: 'French', flag: '🇫🇷' },
  { id: 'English', label: 'English', flag: '🇬🇧' },
  { id: 'Spanish', label: 'Spanish', flag: '🇪🇸' },
  { id: 'Arabic', label: 'Arabic', flag: '🇸🇦' },
];

const QUESTION_COUNTS = [5, 8];

export default function AITest() {
  const { language: uiLanguage, t } = useApp();

  const [stage, setStage] = useState('setup'); // 'setup' | 'loading' | 'quiz' | 'result'
  const [targetLang, setTargetLang] = useState('French');
  const [questionCount, setQuestionCount] = useState(5);
  const [loadingText, setLoadingText] = useState('');
  const [error, setError] = useState('');

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [customKey, setCustomKey] = useState(() => getSavedGeminiKey());
  const [keySavedMsg, setKeySavedMsg] = useState(false);

  const handleSaveKey = () => {
    saveGeminiKey(customKey);
    setKeySavedMsg(true);
    setTimeout(() => setKeySavedMsg(false), 2000);
  };

  const handleStartTest = async () => {
    setError('');
    setLoadingText('AI Agent is generating your placement test...');
    setStage('loading');

    try {
      const generated = await generateLevelTest(targetLang, questionCount);
      setQuestions(generated);
      setCurrentIndex(0);
      setAnswers({});
      setResult(null);
      setStage('quiz');
    } catch (err) {
      setError(err.message || 'Could not generate test. Please try again.');
      setStage('setup');
    }
  };

  const handleSelectOption = (optionIndex) => {
    setAnswers((prev) => ({ ...prev, [currentIndex]: optionIndex }));
  };

  const handleWritingChange = (value) => {
    setAnswers((prev) => ({ ...prev, [currentIndex]: value }));
  };

  const handleSubmitTest = async () => {
    setError('');
    setLoadingText('AI Agent is evaluating your language level...');
    setStage('loading');

    try {
      const evaluation = await evaluateLevelTest(targetLang, questions, answers, uiLanguage);
      setResult(evaluation);
      setStage('result');
    } catch (err) {
      setError(err.message || 'Evaluation failed. Please try again.');
      setStage('quiz');
    }
  };

  const handleReset = () => {
    setStage('setup');
    setQuestions([]);
    setAnswers({});
    setResult(null);
    setError('');
  };

  const currentQuestion = questions[currentIndex];
  const isCurrentAnswered =
    currentQuestion?.type === 'mcq'
      ? answers[currentIndex] !== undefined
      : Boolean(answers[currentIndex]?.trim());
  const isLastQuestion = currentIndex === questions.length - 1;
  const progressPercent =
    questions.length > 0 ? Math.round(((currentIndex + 1) / questions.length) * 100) : 0;

  return (
    <div className="tests-page">
      <div className="tests-header">
        <span className="tests-badge">{t('AI Placement Agent')}</span>
        <h1 className="tests-title">{t('Test Level by AI')}</h1>
        <p className="tests-subtitle">
          {t('Take an adaptive CEFR placement test powered by Gemini AI.')}
        </p>
      </div>

      {error && (
        <div className="tests-error" role="alert">
          <span>{error}</span>
        </div>
      )}

      {stage === 'setup' && (
        <div className="tests-card">
          <div className="tests-section">
            <h2>{t('Choose a language to test')}</h2>
            <div className="tests-grid">
              {TARGET_LANGUAGES.map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  className={`tests-choice-btn ${targetLang === lang.id ? 'active' : ''}`}
                  onClick={() => setTargetLang(lang.id)}
                >
                  <span className="choice-flag" aria-hidden="true">{lang.flag}</span>
                  <span>{t(lang.label)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="tests-section">
            <h2>{t('Test length')}</h2>
            <div className="tests-row">
              {QUESTION_COUNTS.map((count) => (
                <button
                  key={count}
                  type="button"
                  className={`tests-choice-btn ${questionCount === count ? 'active' : ''}`}
                  onClick={() => setQuestionCount(count)}
                >
                  <span>
                    {count} {t('Questions')}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {!hasConfiguredGeminiKey() && (
            <div className="tests-section">
              <h2>{t('Gemini API Key')}</h2>
              <div className="tests-key-row">
                <input
                  type="password"
                  value={customKey}
                  onChange={(e) => setCustomKey(e.target.value)}
                  placeholder={t('Paste your Gemini API key...')}
                  className="tests-key-input"
                />
                <button type="button" className="tests-secondary-btn" onClick={handleSaveKey}>
                  {keySavedMsg ? t('Saved!') : t('Save Key')}
                </button>
              </div>
            </div>
          )}

          <button type="button" className="tests-primary-btn" onClick={handleStartTest}>
            {t('Start AI Level Test')}
          </button>
        </div>
      )}

      {stage === 'loading' && (
        <div className="tests-card tests-loading-card">
          <div className="tests-spinner" aria-hidden="true" />
          <p className="tests-loading-text">{t(loadingText)}</p>
        </div>
      )}

      {stage === 'quiz' && currentQuestion && (
        <div className="tests-card">
          <div className="quiz-top-meta">
            <span className="quiz-counter">
              {t('Question')} {currentIndex + 1} / {questions.length}
            </span>
            <span className="quiz-cefr-pill">{currentQuestion.cefr}</span>
          </div>

          <div className="quiz-progress-track" aria-hidden="true">
            <div
              className="quiz-progress-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <h2 className="quiz-question-text">{currentQuestion.question}</h2>

          {currentQuestion.type === 'mcq' ? (
            <div className="quiz-options">
              {currentQuestion.options.map((option, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`quiz-option-btn ${answers[currentIndex] === idx ? 'selected' : ''}`}
                  onClick={() => handleSelectOption(idx)}
                >
                  <span className="quiz-option-letter">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{option}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="quiz-writing-box">
              <textarea
                rows={4}
                value={answers[currentIndex] || ''}
                onChange={(e) => handleWritingChange(e.target.value)}
                placeholder={t('Write your answer here...')}
                className="quiz-textarea"
              />
            </div>
          )}

          <div className="quiz-actions">
            <button
              type="button"
              className="tests-secondary-btn"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => i - 1)}
            >
              {t('Previous')}
            </button>

            {isLastQuestion ? (
              <button
                type="button"
                className="tests-primary-btn"
                disabled={!isCurrentAnswered}
                onClick={handleSubmitTest}
              >
                {t('Finish & Evaluate')}
              </button>
            ) : (
              <button
                type="button"
                className="tests-primary-btn"
                disabled={!isCurrentAnswered}
                onClick={() => setCurrentIndex((i) => i + 1)}
              >
                {t('Next')}
              </button>
            )}
          </div>
        </div>
      )}

      {stage === 'result' && result && (
        <div className="tests-card result-card">
          <div className="result-hero">
            <div className="result-level-badge">
              <span className="result-cefr">{result.cefrLevel}</span>
            </div>
            <div>
              <h2 className="result-level-title">{result.levelTitle}</h2>
              <p className="result-score">
                {t('Estimated Score')}: <strong>{result.scorePercent}%</strong>
              </p>
            </div>
          </div>

          <p className="result-summary">{result.summary}</p>

          <div className="result-columns">
            <div className="result-box">
              <h3>{t('Strengths')}</h3>
              <ul>
                {(result.strengths || []).map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="result-box">
              <h3>{t('Areas to Improve')}</h3>
              <ul>
                {(result.improvements || []).map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="result-recommendation">
            <h3>{t('AI Study Recommendation')}</h3>
            <p>{result.recommendation}</p>
          </div>

          <button type="button" className="tests-primary-btn" onClick={handleReset}>
            {t('Take Another Test')}
          </button>
        </div>
      )}
    </div>
  );
}
