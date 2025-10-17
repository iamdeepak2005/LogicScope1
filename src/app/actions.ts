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

    if (language === 'python') {
      const isComment = trimmedLine.startsWith('#');
      if (!isComment) {
        if (trimmedLine.startsWith('import ') && !line.includes(' as ') && code.split(line.split(' ')[1].trim()).length - 1 <= 1) {
            results.imports.push({ line: lineNumber, message: `Unused import: '${line.split(' ')[1]}'` });
        }
        if (line.match(/if .+( |)$/) && !trimmedLine.endsWith(':')) {
            results.syntax.push({ line: lineNumber, message: 'Missing colon at end of if statement' });
        }
        if (trimmedLine.startsWith('return') && index + 1 < lines.length && lines[index + 1].trim() !== '') {
            const currentIndent = line.search(/\S/);
            const nextIndent = lines[index+1].search(/\S/);
            if(nextIndent >= currentIndent) {
                results.logic.push({ line: lineNumber + 1, message: 'Unreachable code detected after return statement.' });
            }
        }
        const assignmentInIf = /if\s+[^=]*\s=\s[^=]/.exec(line);
        if (assignmentInIf) {
            results.logic.push({ line: lineNumber, message: 'Assignment operator (=) used in conditional statement, did you mean (==)?' });
        }
      }
      if(line.includes('while True') && !code.includes('break')) {
        results.logic.push({ line: lineNumber, message: 'Possible infinite loop. No break found.' });
      }

    }

    if (language === 'c' || language === 'java') {
      const isComment = trimmedLine.startsWith('//') || (language === 'c' && trimmedLine.startsWith('#'));
      if (!isComment) {
        if (trimmedLine.length > 1 && !trimmedLine.endsWith(';') && !trimmedLine.endsWith('{') && !trimmedLine.endsWith('}') && !line.includes('main()')) {
            results.syntax.push({ line: lineNumber, message: 'Missing semicolon at end of statement' });
        }
        if (trimmedLine.startsWith('return') && index + 1 < lines.length && lines[index + 1].trim() !== '}') {
             results.logic.push({ line: lineNumber + 1, message: 'Unreachable code detected after return statement.' });
        }
         const assignmentInIf = /if\s*\([^=]*\s=\s[^=][^)]*\)/.exec(line);
        if (assignmentInIf) {
            results.logic.push({ line: lineNumber, message: 'Assignment operator (=) used in conditional statement, did you mean (==)?' });
        }
      }
      if(line.includes('while(true)') && !code.includes('break')) {
        results.logic.push({ line: lineNumber, message: 'Possible infinite loop. No break found.' });
      }
    }
  });

  // Unused variable check (simple version)
  const declaredVars = new Set<string>();
  const usedVars = new Set<string>();
  
  lines.forEach((line, index) => {
    const isComment = line.trim().startsWith('#') || line.trim().startsWith('//');
    if(isComment) return;

    let match;
    if (language === 'python') {
        const varRegex = /([a-zA-Z_][a-zA-Z0-9_]*)\s*=/g;
        while((match = varRegex.exec(line)) !== null) {
            if(match[1] !== 'if' && match[1] !== 'while' && match[1] !== 'for') {
              declaredVars.add(match[1]);
            }
        }
        declaredVars.forEach(v => {
            const useRegex = new RegExp(`\\b${v}\\b`, 'g');
            if ((code.match(useRegex) || []).length <= 1) {
                // This is a naive check, will have false positives
            }
        });
    } else { // C / Java
        const varRegex = /(?:int|String|char|float|double|long)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*=?/g;
         while((match = varRegex.exec(line)) !== null) {
            declaredVars.add(match[1]);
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

export async function executeCode(
  code: string,
  language: 'python' | 'c' | 'java'
): Promise<ExecutionResult> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (language === 'python') {
        if (code.includes('print("Hello, Python!")')) {
            return { stdout: 'Hello, Python!\n', stderr: '', status: 'success' };
        }
    }
    if (language === 'java') {
        if (code.includes('System.out.println("Hello, Java!")')) {
            return { stdout: 'Hello, Java!\n', stderr: '', status: 'success' };
        }
    }
    if (language === 'c') {
        if (code.includes('printf("Hello, C!")')) {
            return { stdout: 'Hello, C!\n', stderr: '', status: 'success' };
        }
    }
    
    if(code.includes('error')) {
        return { stdout: '', stderr: `Traceback (most recent call last):\n  File "<stdin>", line 1, in <module>\nNameError: name 'error' is not defined`, status: 'error' };
    }

    return { stdout: 'Execution finished.\n', stderr: '', status: 'success' };
}
