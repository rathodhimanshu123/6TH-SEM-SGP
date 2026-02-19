// AI Teaching Service using OpenAI
import OpenAI from 'openai';
import prisma from '../lib/prisma';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface TeachTopicParams {
  topicName: string;
  language?: 'english' | 'hindi' | 'hinglish';
  difficulty?: string;
}

interface AITeachingResponse {
  explanation: string;
  codeExample: string;
  timeComplexity: string;
  spaceComplexity: string;
  realWorldExample: string;
  keyPoints: string[];
}

export class AITeachingService {
  
  /**
   * Generate comprehensive teaching explanation for a DSA topic
   */
  async teachTopic(params: TeachTopicParams): Promise<AITeachingResponse> {
    const { topicName, language = 'english', difficulty = 'beginner' } = params;

    // Check if OpenAI API key is configured
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key') {
      console.warn('OpenAI API key not configured, returning fallback content');
      return this.getFallbackContent(topicName, difficulty);
    }

    const prompt = this.buildTeachingPrompt(topicName, language, difficulty);

    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: `You are an expert DSA (Data Structures and Algorithms) teacher. 
            Explain concepts clearly, provide code examples, and use real-world analogies. 
            Adapt your language to ${language}. Keep explanations student-friendly and engaging.`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000,
      });

      const response = completion.choices[0].message.content;
      return this.parseAIResponse(response || '');
      
    } catch (error) {
      console.error('OpenAI API Error:', error);
      // Return fallback content instead of throwing error
      return this.getFallbackContent(topicName, difficulty);
    }
  }

  /**
   * Build teaching prompt
   */
  private buildTeachingPrompt(topicName: string, language: string, difficulty: string): string {
    return `
Teach the following DSA topic to a ${difficulty} level student:

Topic: ${topicName}
Language: ${language}

Please provide:
1. Clear explanation of the concept
2. Code example with comments
3. Time complexity analysis
4. Space complexity analysis
5. Real-world analogy or example
6. Key points to remember (3-5 points)

Format your response as JSON with these keys:
- explanation
- codeExample
- timeComplexity
- spaceComplexity
- realWorldExample
- keyPoints (array)
    `.trim();
  }

  /**
   * Parse AI response
   */
  private parseAIResponse(response: string): AITeachingResponse {
    try {
      // Try to extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      // Fallback: create structured response
      return {
        explanation: response,
        codeExample: '',
        timeComplexity: 'To be analyzed',
        spaceComplexity: 'To be analyzed',
        realWorldExample: '',
        keyPoints: []
      };
    } catch (error) {
      console.error('Failed to parse AI response:', error);
      return {
        explanation: response,
        codeExample: '',
        timeComplexity: '',
        spaceComplexity: '',
        realWorldExample: '',
        keyPoints: []
      };
    }
  }

  /**
   * Generate quiz questions for a topic
   */
  async generateQuiz(topicName: string, difficulty: string, count: number = 5) {
    const prompt = `
Generate ${count} multiple choice questions for the DSA topic: ${topicName}
Difficulty: ${difficulty}

Format each question as JSON with:
- question: the question text
- options: array of 4 options
- correctAnswer: the correct option
- explanation: why this is correct

Return as JSON array.
    `.trim();

    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'You are a DSA quiz generator. Create clear, accurate questions.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.8,
        max_tokens: 1500,
      });

      const response = completion.choices[0].message.content || '[]';
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      return jsonMatch ? JSON.parse(jsonMatch[0]) : [];
      
    } catch (error) {
      console.error('Quiz generation error:', error);
      return [];
    }
  }

  /**
   * Answer student doubts
   */
  async answerDoubt(doubtText: string, topicName?: string, userId?: string) {
    const prompt = `
Student doubt: ${doubtText}
${topicName ? `Related topic: ${topicName}` : ''}

Provide a clear, encouraging answer that helps the student understand the concept better.
    `.trim();

    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'You are a patient DSA teacher. Answer doubts clearly and encouragingly.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 800,
      });

      const answer = completion.choices[0].message.content || 'Unable to generate answer';

      // Save doubt and answer to database if userId provided
      if (userId) {
        await prisma.doubt.create({
          data: {
            userId,
            doubtText,
            aiResponse: answer,
            status: 'resolved',
            resolvedAt: new Date(),
          }
        });
      }

      return answer;
      
    } catch (error) {
      console.error('Doubt answering error:', error);
      throw new Error('Failed to answer doubt');
    }
  }

  /**
   * Generate coding problem
   */
  async generateCodingProblem(topicName: string, difficulty: string) {
    const prompt = `
Generate a coding problem for: ${topicName}
Difficulty: ${difficulty}

Provide:
- title: problem title
- description: problem description
- starterCode: starter code template
- testCases: array of test cases with input and expected output
- solution: complete solution code
- hints: array of hints

Return as JSON.
    `.trim();

    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'You are a coding problem generator for DSA practice.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.8,
        max_tokens: 2000,
      });

      const response = completion.choices[0].message.content || '{}';
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      return jsonMatch ? JSON.parse(jsonMatch[0]) : null;
      
    } catch (error) {
      console.error('Coding problem generation error:', error);
      return null;
    }
  }

  /**
   * Get fallback content when OpenAI is not available
   */
  private getFallbackContent(topicName: string, difficulty: string): AITeachingResponse {
    return {
      explanation: `Learn about ${topicName}

This is a ${difficulty} level topic in Data Structures and Algorithms.

${topicName} is an important concept that helps you understand fundamental programming principles and problem-solving techniques.

Key aspects to understand:
• The core concept and its purpose
• How it works step by step
• When and why to use it
• Common patterns and implementations

To fully master this topic:
1. Study the code examples provided
2. Understand the time and space complexity
3. Practice implementing it yourself
4. Solve related problems

Note: For AI-generated detailed explanations, please configure the OpenAI API key in your environment variables.`,
      
      codeExample: `// ${topicName} Implementation
// Example code structure

function example() {
  // Implementation details
  // Study the topic documentation for complete code examples
  console.log("${topicName} implementation");
}

// Time Complexity: Varies based on implementation
// Space Complexity: Varies based on implementation`,

      timeComplexity: 'Varies based on specific implementation. Study the topic documentation for detailed analysis.',
      
      spaceComplexity: 'Varies based on specific implementation. Study the topic documentation for detailed analysis.',
      
      realWorldExample: `${topicName} is used in many real-world applications including software development, system design, and algorithm optimization.`,
      
      keyPoints: [
        `Understand the fundamental concept of ${topicName}`,
        'Learn the implementation details and patterns',
        'Analyze time and space complexity',
        'Practice with various examples',
        'Apply the concept to solve problems'
      ]
    };
  }
}

export default new AITeachingService();
