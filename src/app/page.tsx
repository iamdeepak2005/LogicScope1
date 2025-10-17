'use client';

import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useDebounce } from '@/hooks/use-debounce';
import { EditorHeader } from '@/components/logic-scope/header';
import { CodeEditor } from '@/components/logic-scope/editor';
import { ErrorSidebar } from '@/components/logic-scope/error-sidebar';
import { ConsolePanel } from '@/components/logic-scope/console-panel';
import { analyzeCode, type AnalysisResult, executeCode, type ExecutionResult } from '@/app/actions';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';

const initialCodeSamples = {
  python: 'import math\n\ndef my_function():\n  if True:\n    print("Hello, Python!")\n\nwhile True:\n  pass',
  java: 'import java.util.ArrayList;\n\nclass Main {\n  public static void main(String[] args) {\n    System.out.println("Hello, Java!");\n    while(true){}\n  }\n}',
  c: '#include <stdio.h>\n\nint main() {\n  printf("Hello, C!");\n  while(true){}\n  return 0;\n}',
};

export type Language = 'python' | 'c' | 'java';

export default function Home() {
  const [language, setLanguage] = useState<Language>('python');
  const [code, setCode] = useState<string>(initialCodeSamples.python);
  const [analysis, setAnalysis] = useState<AnalysisResult>({ syntax: [], imports: [], logic: [] });
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  
  const { toast } = useToast();
  const debouncedCode = useDebounce(code, 750);

  const handleLanguageChange = (newLang: Language) => {
    setLanguage(newLang);
    setCode(initialCodeSamples[newLang]);
    setAnalysis({ syntax: [], imports: [], logic: [] });
    setExecutionResult(null);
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

  const handleRunCode = useCallback(async () => {
    setIsExecuting(true);
    setExecutionResult(null);
    try {
      const result = await executeCode(code, language);
      setExecutionResult(result);
    } catch (error) {
       toast({
        variant: 'destructive',
        title: 'Execution Failed',
        description: 'Could not run the code.',
      });
      console.error(error);
    } finally {
      setIsExecuting(false);
    }
  }, [code, language, toast]);
  
  useEffect(() => {
    if (debouncedCode !== undefined) {
      runAnalysis(debouncedCode, language);
    }
  }, [debouncedCode, language, runAnalysis]);

  useEffect(() => {
    const handleCtrlEnter = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key === 'Enter') {
        event.preventDefault();
        handleRunCode();
      }
    };
    window.addEventListener('keydown', handleCtrlEnter);
    return () => {
      window.removeEventListener('keydown', handleCtrlEnter);
    };
  }, [handleRunCode]);

  return (
    <div className="flex flex-col h-screen bg-background text-foreground">
      <EditorHeader
        language={language}
        setLanguage={handleLanguageChange}
        onRun={handleRunCode}
        isExecuting={isExecuting}
      />
      <main className="flex-grow flex min-h-0">
        <ResizablePanelGroup direction="horizontal" className="flex-grow">
          <ResizablePanel defaultSize={75}>
            <ResizablePanelGroup direction="vertical">
              <ResizablePanel defaultSize={70}>
                <CodeEditor
                  code={code}
                  language={language}
                  onCodeChange={(newCode) => setCode(newCode || '')}
                  analysis={analysis}
                />
              </ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize={30} minSize={10} collapsible>
                  <ConsolePanel 
                    code={code} 
                    language={language}
                    executionResult={executionResult}
                    isExecuting={isExecuting}
                  />
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={25} minSize={20} collapsible className="hidden lg:block">
            <ErrorSidebar 
              analysis={analysis} 
              code={code}
              language={language}
              onApplyFix={setCode}
            />
          </ResizablePanel>
        </ResizablePanelGroup>
      </main>
    </div>
  );
}
