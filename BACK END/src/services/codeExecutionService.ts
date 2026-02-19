// Code Execution Service using Judge0 API
import axios from 'axios';
import prisma from '../lib/prisma';

interface ExecutionResult {
  stdout: string | null;
  stderr: string | null;
  status: {
    id: number;
    description: string;
  };
  time: string;
  memory: number;
  compile_output: string | null;
}

interface TestCase {
  input: string;
  expectedOutput: string;
}

export class CodeExecutionService {
  private apiKey: string;
  private apiUrl: string;

  constructor() {
    this.apiKey = process.env.JUDGE0_API_KEY || '';
    this.apiUrl = process.env.JUDGE0_API_URL || 'https://judge0-ce.p.rapidapi.com';
  }

  /**
   * Execute code using Judge0 API
   */
  async executeCode(
    code: string,
    language: string,
    stdin: string = ''
  ): Promise<ExecutionResult> {
    const languageId = this.getLanguageId(language);

    try {
      // Submit code
      const submitResponse = await axios.post(
        `${this.apiUrl}/submissions?base64_encoded=false&wait=true`,
        {
          source_code: code,
          language_id: languageId,
          stdin: stdin,
        },
        {
          headers: {
            'content-type': 'application/json',
            'X-RapidAPI-Key': this.apiKey,
            'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
          },
        }
      );

      const token = submitResponse.data.token;

      // Get result
      const resultResponse = await axios.get(
        `${this.apiUrl}/submissions/${token}?base64_encoded=false`,
        {
          headers: {
            'X-RapidAPI-Key': this.apiKey,
            'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
          },
        }
      );

      return resultResponse.data;
      
    } catch (error: any) {
      console.error('Code execution error:', error.response?.data || error.message);
      throw new Error('Failed to execute code');
    }
  }

  /**
   * Run multiple test cases
   */
  async runTestCases(
    code: string,
    language: string,
    testCases: TestCase[]
  ): Promise<{
    passed: number;
    failed: number;
    total: number;
    results: Array<{
      input: string;
      expectedOutput: string;
      actualOutput: string;
      passed: boolean;
      error?: string;
    }>;
  }> {
    const results = [];
    let passed = 0;
    let failed = 0;

    for (const testCase of testCases) {
      try {
        const result = await this.executeCode(code, language, testCase.input);
        
        const actualOutput = (result.stdout || '').trim();
        const expectedOutput = testCase.expectedOutput.trim();
        const testPassed = actualOutput === expectedOutput;

        if (testPassed) {
          passed++;
        } else {
          failed++;
        }

        results.push({
          input: testCase.input,
          expectedOutput: expectedOutput,
          actualOutput: actualOutput,
          passed: testPassed,
          error: result.stderr || undefined,
        });
        
      } catch (error: any) {
        failed++;
        results.push({
          input: testCase.input,
          expectedOutput: testCase.expectedOutput,
          actualOutput: '',
          passed: false,
          error: error.message,
        });
      }
    }

    return {
      passed,
      failed,
      total: testCases.length,
      results,
    };
  }

  /**
   * Submit exam attempt
   */
  async submitExam(
    userId: string,
    examId: string,
    code: string,
    language: string
  ) {
    try {
      // Get exam details
      const exam = await prisma.exam.findUnique({
        where: { id: examId },
      });

      if (!exam) {
        throw new Error('Exam not found');
      }

      // Parse test cases
      const testCases: TestCase[] = JSON.parse(exam.testCases);

      // Run test cases
      const testResults = await this.runTestCases(code, language, testCases);

      // Calculate score
      const score = (testResults.passed / testResults.total) * 100;

      // Save attempt
      const attempt = await prisma.examAttempt.create({
        data: {
          userId,
          examId,
          code,
          language,
          result: testResults.passed === testResults.total ? 'passed' : 'failed',
          score,
          testsPassed: testResults.passed,
          totalTests: testResults.total,
        },
      });

      return {
        attempt,
        testResults,
      };
      
    } catch (error) {
      console.error('Exam submission error:', error);
      throw error;
    }
  }

  /**
   * Get language ID for Judge0
   */
  private getLanguageId(language: string): number {
    const languageMap: { [key: string]: number } = {
      'javascript': 63,
      'python': 71,
      'java': 62,
      'cpp': 54,
      'c': 50,
      'typescript': 74,
    };

    return languageMap[language.toLowerCase()] || 71; // Default to Python
  }

  /**
   * Get supported languages
   */
  getSupportedLanguages() {
    return [
      { name: 'JavaScript', id: 'javascript' },
      { name: 'Python', id: 'python' },
      { name: 'Java', id: 'java' },
      { name: 'C++', id: 'cpp' },
      { name: 'C', id: 'c' },
      { name: 'TypeScript', id: 'typescript' },
    ];
  }
}

export default new CodeExecutionService();
