import { Mistral } from '@mistralai/mistralai';

const apiKey = process.env.MISTRAL_API_KEY;
if (!apiKey) {
  throw new Error('MISTRAL_API_KEY environment variable is not defined');
}

const client = new Mistral({ apiKey });
const MODEL = process.env.MISTRAL_MODEL || 'mistral-small-latest';
const TIMEOUT = 10000; // 10 seconds

function safeParseJSON<T>(raw: string, fallback: T): T {
  try {
    // Remove markdown code fences if present
    const cleaned = raw.replace(/```json\n?|```\n?/g, '').trim();
    return JSON.parse(cleaned) as T;
  } catch (error) {
    console.warn('Failed to parse AI JSON response:', error, 'Raw:', raw);
    return fallback;
  }
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_resolve, reject) =>
      setTimeout(() => reject(new Error('AI request timeout')), timeoutMs)
    ),
  ]);
}

export const aiService = {
  async analyzeSentiment(text: string) {
    try {
      const response = await withTimeout(
        client.chat.complete({
          model: MODEL,
          temperature: 0.1,
          messages: [
            {
              role: 'user',
              content: `Analyze the sentiment of this text and return ONLY valid JSON (no markdown): {"sentiment": "positive"|"neutral"|"negative", "score": number (-1 to 1), "confidence": number (0 to 1)}.\n\nText: "${text}"`,
            },
          ],
        }),
        TIMEOUT
      );

      const raw = response.choices?.[0]?.message?.content;
      const textContent = typeof raw === 'string' ? raw : '';

      return safeParseJSON(textContent, {
        sentiment: 'neutral',
        score: 0,
        confidence: 0,
      });
    } catch (error) {
      console.warn('Sentiment analysis failed:', error);
      return {
        sentiment: 'neutral',
        score: 0,
        confidence: 0,
      };
    }
  },

  async summarizeThread(question: string, answers: string[]) {
    try {
      const answersText = answers
        .map((a, i) => `Answer ${i + 1}: ${a}`)
        .join('\n');

      const response = await withTimeout(
        client.chat.complete({
          model: MODEL,
          temperature: 0.3,
          maxTokens: 150,
          messages: [
            {
              role: 'user',
              content: `Summarize this Q&A thread in under 100 words.\n\nQuestion: ${question}\n${answersText}`,
            },
          ],
        }),
        TIMEOUT
      );

      const raw = response.choices?.[0]?.message?.content;
      return typeof raw === 'string' ? raw : 'Summary unavailable.';
    } catch (error) {
      console.warn('Thread summarization failed:', error);
      return 'Summary unavailable.';
    }
  },

  async identifyKnowledgeGaps(
    questions: { title: string; description: string; tags: string[] }[]
  ) {
    try {
      const questionsText = questions
        .map(
          (q) =>
            `Question: ${q.title}\nDescription: ${q.description}\nTags: ${q.tags.join(', ')}`
        )
        .join('\n---\n');

      const response = await withTimeout(
        client.chat.complete({
          model: MODEL,
          temperature: 0.2,
          maxTokens: 300,
          messages: [
            {
              role: 'user',
              content: `Analyze these questions and return ONLY valid JSON (no markdown): {"topics": string[], "gaps": string[], "recommendations": string[]}.\n\n${questionsText}`,
            },
          ],
        }),
        TIMEOUT
      );

      const raw = response.choices?.[0]?.message?.content;
      const textContent = typeof raw === 'string' ? raw : '';

      return safeParseJSON(textContent, {
        topics: [],
        gaps: [],
        recommendations: [],
      });
    } catch (error) {
      console.warn('Knowledge gap identification failed:', error);
      return {
        topics: [],
        gaps: [],
        recommendations: [],
      };
    }
  },

  async generateFAQ(
    questions: { title: string; description: string; tags: string[] }[]
  ) {
    try {
      const questionsText = questions
        .map(
          (q) =>
            `Q: ${q.title}\nDetails: ${q.description}`
        )
        .join('\n---\n');

      const response = await withTimeout(
        client.chat.complete({
          model: MODEL,
          temperature: 0.2,
          maxTokens: 500,
          messages: [
            {
              role: 'user',
              content: `Based on these common questions, create an FAQ in JSON format. Return ONLY valid JSON (no markdown): {"faqItems": [{"question": string, "answer": string, "category": string}]}.\n\n${questionsText}`,
            },
          ],
        }),
        TIMEOUT
      );

      const raw = response.choices?.[0]?.message?.content;
      const textContent = typeof raw === 'string' ? raw : '';

      return safeParseJSON(textContent, {
        faqItems: [],
      });
    } catch (error) {
      console.warn('FAQ generation failed:', error);
      return {
        faqItems: [],
      };
    }
  },

  async detectTrendingTopics(
    questions: { title: string; description: string; tags: string[]; views: number }[]
  ) {
    try {
      const questionsText = questions
        .map(
          (q) =>
            `Title: ${q.title}\nViews: ${q.views}\nTags: ${q.tags.join(', ')}`
        )
        .join('\n---\n');

      const response = await withTimeout(
        client.chat.complete({
          model: MODEL,
          temperature: 0.3,
          maxTokens: 300,
          messages: [
            {
              role: 'user',
              content: `Analyze these questions and identify trending topics. Return ONLY valid JSON (no markdown): {"trends": [{"topic": string, "frequency": number, "growth": string}], "insights": string[]}.\n\n${questionsText}`,
            },
          ],
        }),
        TIMEOUT
      );

      const raw = response.choices?.[0]?.message?.content;
      const textContent = typeof raw === 'string' ? raw : '';

      return safeParseJSON(textContent, {
        trends: [],
        insights: [],
      });
    } catch (error) {
      console.warn('Trending topics detection failed:', error);
      return {
        trends: [],
        insights: [],
      };
    }
  },
};
