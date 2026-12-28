const ENV_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const STORAGE_KEY = 'lingualearn_gemini_api_key';
const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];

export function getSavedGeminiKey() {
  try {
    return localStorage.getItem(STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveGeminiKey(key) {
  try {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem(STORAGE_KEY, trimmed);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function hasConfiguredGeminiKey() {
  return Boolean(ENV_API_KEY || getSavedGeminiKey());
}

async function callGeminiJson(prompt) {
  const apiKey = ENV_API_KEY || getSavedGeminiKey();
  if (!apiKey) {
    throw new Error('Missing Gemini API key. Please enter your Gemini API key below.');
  }

  let lastError = null;

  for (const model of GEMINI_MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.4,
          },
        }),
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody?.error?.message || `Gemini API error (${response.status})`);
      }

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        throw new Error('Empty response from Gemini.');
      }

      const cleaned = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      return JSON.parse(cleaned);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('Failed to reach Gemini API.');
}

export async function generateLevelTest(targetLanguage, questionCount = 5) {
  const mcqCount = Math.max(2, questionCount - 1);

  const prompt = `You are a certified language placement examiner.
Create a ${targetLanguage} language proficiency placement test with ${questionCount} questions total:
- First ${mcqCount} questions must be "mcq" (multiple choice) progressing in difficulty from CEFR A1 to C1 (testing grammar, vocabulary, and contextual understanding in ${targetLanguage}).
- The final 1 question must be "writing" (a short open-ended prompt asking the learner to write 2-3 sentences in ${targetLanguage}).

Return ONLY a valid JSON object with this exact schema:
{
  "questions": [
    {
      "id": 1,
      "type": "mcq",
      "cefr": "A1",
      "question": "Question text in ${targetLanguage}",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0
    },
    {
      "id": ${questionCount},
      "type": "writing",
      "cefr": "B1",
      "question": "Short writing prompt in ${targetLanguage}"
    }
  ]
}`;

  const result = await callGeminiJson(prompt);
  if (!Array.isArray(result?.questions) || result.questions.length === 0) {
    throw new Error('Invalid test format received from AI.');
  }
  return result.questions;
}

export async function evaluateLevelTest(targetLanguage, questions, answers, feedbackLang = 'en') {
  const langNameMap = {
    en: 'English',
    fr: 'French',
    ar: 'Arabic',
  };
  const feedbackLanguage = langNameMap[feedbackLang] || 'English';

  const submission = questions.map((q, idx) => {
    if (q.type === 'mcq') {
      const selectedIdx = answers[idx];
      return {
        id: q.id,
        type: 'mcq',
        cefr: q.cefr,
        question: q.question,
        userAnswer: selectedIdx !== undefined ? q.options[selectedIdx] : '(No answer)',
        correctAnswer: q.options[q.correctIndex],
        isCorrect: selectedIdx === q.correctIndex,
      };
    }
    return {
      id: q.id,
      type: 'writing',
      cefr: q.cefr,
      question: q.question,
      userAnswer: answers[idx] || '(No answer)',
    };
  });

  const prompt = `You are a certified ${targetLanguage} language placement AI agent.
Evaluate the following learner's test submission and determine their CEFR level (A1, A2, B1, B2, C1, or C2).
Write all feedback fields ("levelTitle", "summary", "strengths", "improvements", "recommendation") in ${feedbackLanguage}.

Submission:
${JSON.stringify(submission, null, 2)}

Return ONLY a valid JSON object with this exact schema:
{
  "cefrLevel": "B1",
  "levelTitle": "Intermediate",
  "scorePercent": 72,
  "summary": "2-3 sentence assessment of their ${targetLanguage} proficiency.",
  "strengths": ["Strength 1", "Strength 2"],
  "improvements": ["Area to improve 1", "Area to improve 2"],
  "recommendation": "Actionable next step for studying ${targetLanguage}."
}`;

  return callGeminiJson(prompt);
}
