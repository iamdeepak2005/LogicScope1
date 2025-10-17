'use client';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { type AnalysisResult, type CodeError } from '@/app/actions';
import { AlertTriangle, FileWarning, Lightbulb, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { getAiFix } from '@/app/actions';
import { FixSuggestionDialog } from './fix-suggestion-dialog';

type ErrorSidebarProps = {
  analysis: AnalysisResult;
  code: string;
  language: 'python' | 'c' | 'java';
  onApplyFix: (newCode: string) => void;
};

const ErrorCategory = ({ 
  title, 
  errors, 
  icon,
  code,
  language,
  onApplyFix,
  isFixable,
}: { 
  title: string; 
  errors: CodeError[]; 
  icon: React.ReactNode;
  code: string;
  language: 'python' | 'c' | 'java';
  onApplyFix: (newCode: string) => void;
  isFixable?: boolean;
}) => {
  const [fixingError, setFixingError] = useState<CodeError | null>(null);
  const [suggestedFix, setSuggestedFix] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleFixClick = async (error: CodeError) => {
    setFixingError(error);
    try {
      const result = await getAiFix(code, language, `Line ${error.line}: ${error.message}`);
      if (result.fixedCode) {
        setSuggestedFix(result.fixedCode);
        setIsDialogOpen(true);
      }
    } finally {
      setFixingError(null);
    }
  };

  const handleConfirmFix = () => {
    if(suggestedFix) {
      onApplyFix(suggestedFix);
    }
    setIsDialogOpen(false);
    setSuggestedFix(null);
  }

  if (errors.length === 0) {
    return null;
  }

  return (
    <AccordionItem value={title.toLowerCase()}>
      <AccordionTrigger className="hover:no-underline">
        <div className="flex items-center gap-2">
          {icon}
          <span>{title} ({errors.length})</span>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <ul className="space-y-2">
          {errors.map((error, index) => (
            <li key={index} className="text-sm text-muted-foreground p-2 rounded-md hover:bg-accent/10 flex justify-between items-center">
              <div>
                <span className="font-mono text-foreground/80">L{error.line}:</span> {error.message}
              </div>
              {isFixable && (
                <Button 
                  size="sm" 
                  variant="ghost" 
                  onClick={() => handleFixClick(error)}
                  disabled={fixingError === error}
                  className="h-auto px-2 py-1"
                >
                  {fixingError === error ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4 text-primary" />
                  )}
                </Button>
              )}
            </li>
          ))}
        </ul>
        {suggestedFix && (
          <FixSuggestionDialog
            isOpen={isDialogOpen}
            onClose={() => setIsDialogOpen(false)}
            originalCode={code}
            suggestedCode={suggestedFix}
            onConfirm={handleConfirmFix}
            language={language}
          />
        )}
      </AccordionContent>
    </AccordionItem>
  );
};

export function ErrorSidebar({ analysis, code, language, onApplyFix }: ErrorSidebarProps) {
  const { syntax, imports, logic } = analysis;
  const totalErrors = syntax.length + imports.length + logic.length;

  return (
    <aside className="w-full h-full p-4 border-l bg-card overflow-y-auto">
      <h2 className="text-lg font-semibold mb-4">Issues ({totalErrors})</h2>
      {totalErrors === 0 ? (
        <div className="flex flex-col items-center justify-center h-4/5 text-center">
             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-16 w-16 text-green-500 mb-4"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"></path><path d="m9 12 2 2 4-4"></path></svg>
            <p className="text-md font-semibold text-foreground">No Issues Found</p>
            <p className="text-sm text-muted-foreground mt-1">Your code looks clean. Keep up the great work!</p>
        </div>
      ) : (
        <Accordion type="multiple" className="w-full" defaultValue={['syntax', 'imports', 'logic']}>
          <ErrorCategory title="Syntax Errors" errors={syntax} icon={<AlertTriangle className="text-red-500" />} code={code} language={language} onApplyFix={onApplyFix} isFixable />
          <ErrorCategory title="Import Warnings" errors={imports} icon={<FileWarning className="text-yellow-500" />} code={code} language={language} onApplyFix={onApplyFix} isFixable />
          <ErrorCategory title="Logic Flaws" errors={logic} icon={<Lightbulb className="text-blue-400" />} code={code} language={language} onApplyFix={onApplyFix} isFixable />
        </Accordion>
      )}
    </aside>
  );
}
