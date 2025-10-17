'use server';

import { suggestCodeImprovements } from '@/ai/flows/suggest-code-improvements';
import { fixCodeFlaw } from '@/ai/flows/fix-code-flaw';

export type CodeError = {
  line: number;
  message: string;
};

export type AnalysisResult = {
  syntax: CodeError[];
  imports: CodeError[];
  logic: CodeError[];
};

export type ExecutionResult = {
    stdout: string;
    stderr: string;
    status: 'success' | 'error';
};

const mockLint = (code: string, language: 'python' | 'c' | 'java'): AnalysisResult => {
  const results: AnalysisResult = { syntax: [], imports: [], logic: [] };
  const lines = code.split('\n');

  lines.forEach((line, index) => {
    const lineNumber = index + 1;
    const trimmedLine = line.trim();
    const isComment = language === 'python' ? trimmedLine.startsWith('#') : trimmedLine.startsWith('//');

    if (!isComment) {
        if (language === 'python') {
            if (trimmedLine.startsWith('import ') && !line.includes(' as ') && code.split(line.split(' ')[1].trim()).length - 1 <= 1) {
                results.imports.push({ line: lineNumber, message: `Unused import: '${line.split(' ')[1]}'` });
            }
            if (line.match(/if .+( |)$/) && !trimmedLine.endsWith(':')) {
                results.syntax.push({ line: lineNumber, message: 'Missing colon at end of if statement' });
            }
            const assignmentInIf = /if\s+[^=]*\s=\s[^=]/.exec(line);
            if (assignmentInIf) {
                results.logic.push({ line: lineNumber, message: 'Assignment operator (=) used in conditional statement, did you mean (==)?' });
            }
        }

        if (language === 'c' || language === 'java') {
            if (trimmedLine.length > 1 && !trimmedLine.endsWith(';') && !trimmedLine.endsWith('{') && !trimmedLine.endsWith('}') && !line.includes('main()')) {
                results.syntax.push({ line: lineNumber, message: 'Missing semicolon at end of statement' });
            }
            const assignmentInIf = /if\s*\([^=]*\s=\s[^=][^)]*\)/.exec(line);
            if (assignmentInIf) {
                results.logic.push({ line: lineNumber, message: 'Assignment operator (=) used in conditional statement, did you mean (==)?' });
            }
        }
    }
    
    if(line.includes('while True') || line.includes('while(true)')) {
        if (!code.includes('break')) {
             results.logic.push({ line: lineNumber, message: 'Possible infinite loop. No break found.' });
        }
    }

    if (trimmedLine.startsWith('return')) {
      const currentIndent = line.search(/\S/);
      if (index + 1 < lines.length) {
          const nextLine = lines[index+1];
          const nextIndent = nextLine.search(/\S/);
          const nextLineTrimmed = nextLine.trim();

          if(language === 'python') {
              if (nextIndent >= currentIndent && nextLineTrimmed !== '') {
                  results.logic.push({ line: lineNumber + 1, message: 'Unreachable code detected after return statement.' });
              }
          } else { // C or Java
              if (nextLineTrimmed !== '}') {
                   results.logic.push({ line: lineNumber + 1, message: 'Unreachable code detected after return statement.' });
              }
          }
      }
    }
  });

  // Unused variable check
    const varRegexPython = /([a-zA-Z_][a-zA-Z0-9_]*)\s*=/g;
    const varRegexCJ = /(?:int|String|char|float|double|long)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*=?/g;
    const declaredVars = new Map<string, { line: number, used: boolean }>();

    lines.forEach((line, index) => {
        const isComment = line.trim().startsWith('#') || line.trim().startsWith('//');
        if (isComment) return;

        let match;
        const regex = language === 'python' ? varRegexPython : varRegexCJ;
        while ((match = regex.exec(line)) !== null) {
            const varName = match[1];
            if (varName && !declaredVars.has(varName)) {
                declaredVars.set(varName, { line: index + 1, used: false });
            }
        }
    });

    lines.forEach((line, index) => {
        declaredVars.forEach((value, key) => {
            if (index + 1 > value.line) {
                 const useRegex = new RegExp(`\\b${key}\\b`, 'g');
                 if(line.match(useRegex)) {
                     const assignmentRegex = language === 'python' ? new RegExp(`\\b${key}\\b\\s*=`) : new RegExp(`(?:int|String|char|float|double|long)\\s+\\b${key}\\b\\s*=?`);
                     if(!line.match(assignmentRegex)) {
                        value.used = true;
                     }
                 }
            }
        });
    });

    declaredVars.forEach((value, key) => {
        if (!value.used) {
            results.logic.push({ line: value.line, message: `Unused variable: '${key}' is declared but never used.` });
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

export async function getAiFix(
  code: string,
  language: 'python' | 'c' | 'java',
  error: string
): Promise<{ fixedCode: string }> {
  if (!code.trim()) {
    return { fixedCode: '' };
  }
  try {
    const result = await fixCodeFlaw({ code, language, error });
    return result;
  } catch (error) {
    console.error('Error getting AI fix:', error);
    return { fixedCode: '' };
  }
}

export async function executeCode(
  code: string,
  language: 'python' | 'c' | 'java'
): Promise<ExecutionResult> {
    try {
        const response = await fetch('http://localhost:8000/execute', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ code, language }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            return {
                stdout: '',
                stderr: `API Error: ${response.statusText} - ${errorText}`,
                status: 'error',
            };
        }

        const result: { output: string; error: string; success: boolean } = await response.json();
        
        return {
            stdout: result.output,
            stderr: result.error,
            status: result.success ? 'success' : 'error',
        };
    } catch (error: any) {
        return {
            stdout: '',
            stderr: `Failed to connect to execution service: ${error.message}`,
            status: 'error',
        };
    }
}
