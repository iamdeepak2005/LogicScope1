'use server';

import { suggestCodeImprovements } from '@/ai/flows/suggest-code-improvements';

export type CodeError = {
  line: number;
  message: string;
};

export type AnalysisResult = {
  syntax: CodeError[];
  imports: CodeError[];
  logic: CodeError[];
};

const mockLint = (code: string, language: 'python' | 'c' | 'java'): AnalysisResult => {
  const results: AnalysisResult = { syntax: [], imports: [], logic: [] };
  const lines = code.split('\n');

  lines.forEach((line, index) => {
    const lineNumber = index + 1;

    if (language === 'python') {
      if (line.trim().startsWith('import ') && !line.includes(' as ') && code.split(line.split(' ')[1].trim()).length - 1 <= 1) {
        results.imports.push({ line: lineNumber, message: `Unused import: '${line.split(' ')[1]}'` });
      }
      if (line.match(/if .+( |)$/) && !line.trim().endsWith(':')) {
        results.syntax.push({ line: lineNumber, message: 'Missing colon at end of if statement' });
      }
      if(line.includes('while True') && !code.includes('break')) {
        results.logic.push({ line: lineNumber, message: 'Possible infinite loop. No break found.' });
      }
    }

    if (language === 'c' || language === 'java') {
      if (line.trim().length > 1 && !line.trim().endsWith(';') && !line.trim().endsWith('{') && !line.trim().endsWith('}') && !line.trim().startsWith('#') && !line.trim().startsWith('//') && !line.includes('main()')) {
        results.syntax.push({ line: lineNumber, message: 'Missing semicolon at end of statement' });
      }
      if(line.includes('while(true)') && !code.includes('break')) {
        results.logic.push({ line: lineNumber, message: 'Possible infinite loop. No break found.' });
      }
    }
  });

  return results;
};


export async function analyzeCode(
  code: string,
  language: 'python' | 'c' | 'java'
): Promise<AnalysisResult> {
  try {
    const analysis = mockLint(code, language);
    return analysis;
  } catch (error) {
    console.error('Error analyzing code:', error);
    return { syntax: [], imports: [], logic: [] };
  }
}

export async function getAiSuggestions(
    code: string,
    language: 'python' | 'c' | 'java'
): Promise<string[]> {
    if (!code.trim()) {
        return ["Code is empty. Write some code to get suggestions."];
    }
    try {
        const result = await suggestCodeImprovements({ code, language });
        return result.suggestions;
    } catch(error) {
        console.error("Error getting AI suggestions:", error);
        return ["An error occurred while fetching AI suggestions."];
    }
}
