import { GoogleGenAI } from '@google/genai';
import config from '../core/config.js';
import logger from '../core/logger.js';

export class GeminiClient {
  constructor() {
    this.client = null;
    this.history = [];
  }

  /**
   * Initialize the Gemini client
   */
  initialize() {
    try {
      const apiKey = config.validateApiKey();
      this.client = new GoogleGenAI({ apiKey });
      return true;
    } catch (error) {
      logger.error(error.message);
      return false;
    }
  }

  /**
   * Generate content with streaming support
   */
  async generateContent(prompt, options = {}) {
    if (!this.client) {
      if (!this.initialize()) {
        throw new Error('Failed to initialize Gemini client');
      }
    }

    const {
      model = config.get('model'),
      stream = false,
      systemPrompt = null,
      temperature = config.get('temperature'),
      maxTokens = config.get('maxTokens')
    } = options;

    try {
      // Build conversation history
      const messages = [];

      if (systemPrompt) {
        messages.push({ role: 'system', content: systemPrompt });
      }

      // Add history
      messages.push(...this.history);

      // Add current prompt
      messages.push({ role: 'user', content: prompt });

      const requestPayload = {
        model,
        contents: [{
          parts: [{
            text: messages.map(m => `${m.role}: ${m.content}`).join('\n\n')
          }]
        }],
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens
        }
      };

      if (stream) {
        return this.streamContent(requestPayload, prompt);
      } else {
        const response = await this.client.models.generateContent(requestPayload);
        const text = response.text;

        // Update history
        this.history.push({ role: 'user', content: prompt });
        this.history.push({ role: 'assistant', content: text });

        // Keep history manageable
        if (this.history.length > 20) {
          this.history = this.history.slice(-20);
        }

        return text;
      }
    } catch (error) {
      logger.error('Gemini API error:', error.message);
      throw error;
    }
  }

  /**
   * Stream content with real-time output
   */
  async *streamContent(requestPayload, originalPrompt) {
    try {
      const stream = await this.client.models.generateContentStream(requestPayload);

      let fullText = '';

      for await (const chunk of stream) {
        const text = chunk.text || '';
        fullText += text;
        yield text;
      }

      // Update history after streaming completes
      this.history.push({ role: 'user', content: originalPrompt });
      this.history.push({ role: 'assistant', content: fullText });

      if (this.history.length > 20) {
        this.history = this.history.slice(-20);
      }
    } catch (error) {
      logger.error('Streaming error:', error.message);
      throw error;
    }
  }

  /**
   * Clear conversation history
   */
  clearHistory() {
    this.history = [];
  }

  /**
   * Get conversation history
   */
  getHistory() {
    return [...this.history];
  }
}

export default new GeminiClient();
