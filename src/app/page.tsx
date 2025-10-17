'use client';

import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useDebounce } from '@/hooks/use-debounce';
import { EditorHeader } from '@/components/logic-scope/header';
import { CodeEditor } from '@/components/logic-scope/editor';
import { ErrorSidebar } from '@/components/logic-scope/error-sidebar';
import { ConsolePanel } from '@/components/logic-scope/console-panel';
import { analyzeCode, type AnalysisResult } from '@/app/actions';

const initialCodeSamples = {
  python: 'import math\n\ndef my_function():\n  if True\n    print("Hello, Python!")\n\nwhile True:\n  pass',
  java: 'import java.util.ArrayList;\n\nclass Main {\n  public static void main(String[] args) {\n    System.out.println("Hello, Java!")\n    while(true){}\n  }\n}',
  c: '#include <stdio.h>\n\nint main() {\n  printf("Hello, C!")\n  while(true){}\n  return 0;\n}',
};

type Language = 'python' | 'c' | 'java';

export default function Home() {
  const [language, setLanguage] = useState<Language>('python');
  const [code, setCode] = useState<string>(initialCodeSamples.python);
  const [analysis, setAnalysis] = useState<AnalysisResult>({ syntax: [], imports: [], logic: [] });
  
  const { toast } = useToast();
  const debouncedCode = useDebounce(code, 750);

  const handleLanguageChange = (newLang: Language) => {
    setLanguage(newLang);
    setCode(initialCodeSamples[newLang]);
    setAnalysis({ syntax: [], imports: [], logic: [] });
  };

  const runAnalysis = useCallback(async (codeToAnalyze: string, lang: Language) => {
    try {
      const result = await analyzeCode(codeToAnalyze, lang);
      setAnalysis(result);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not analyze the code.',
      });
      console.error(error);
    }
  }, [toast]);
  
  useEffect(() => {
    if (debouncedCode !== undefined) {
      runAnalysis(debouncedCode, language);
    }
  }, [debouncedCode, language, runAnalysis]);

  return (
    <div className="flex flex-col h-screen bg-background text-foreground">
      <EditorHeader language={language} setLanguage={handleLanguageChange} />
      <main className="flex-grow flex min-h-0">
        <div className="flex-grow flex flex-col">
          <div className="flex-grow relative">
              <CodeEditor
                  code={code}
                  language={language}
                  onCodeChange={(newCode) => setCode(newCode || '')}
                  analysis={analysis}
              />
          </div>
          <ConsolePanel code={code} language={language} />
        </div>
        <ErrorSidebar analysis={analysis} />
      </main>
    </div>
  );
}
