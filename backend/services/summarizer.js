// backend/services/summarizer.js
// Placeholder: calls to OpenAI or another summarization model

async function summarize(text) {
  // Implement your AI call here, e.g., OpenAI API
  // For now, just return the first 200 characters + "..."
  return text.length > 200 ? text.slice(0, 197) + '...' : text;
}

module.exports = { summarize };
