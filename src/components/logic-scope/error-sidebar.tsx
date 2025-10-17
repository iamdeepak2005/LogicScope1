import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { type AnalysisResult, type CodeError } from '@/app/actions';
import { AlertTriangle, FileWarning, Lightbulb } from 'lucide-react';

type ErrorSidebarProps = {
  analysis: AnalysisResult;
};

const ErrorCategory = ({ title, errors, icon }: { title: string; errors: CodeError[]; icon: React.ReactNode }) => {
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
            <li key={index} className="text-sm text-muted-foreground p-2 rounded-md hover:bg-accent/10 cursor-pointer">
              <span className="font-mono text-foreground/80">L{error.line}:</span> {error.message}
            </li>
          ))}
        </ul>
      </AccordionContent>
    </AccordionItem>
  );
};

export function ErrorSidebar({ analysis }: ErrorSidebarProps) {
  const { syntax, imports, logic } = analysis;
  const totalErrors = syntax.length + imports.length + logic.length;

  return (
    <aside className="w-96 p-4 border-l bg-card overflow-y-auto hidden lg:block">
      <h2 className="text-lg font-semibold mb-4">Issues ({totalErrors})</h2>
      {totalErrors === 0 ? (
        <div className="flex flex-col items-center justify-center h-4/5 text-center">
             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-16 w-16 text-green-500 mb-4"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"></path><path d="m9 12 2 2 4-4"></path></svg>
            <p className="text-md font-semibold text-foreground">No Issues Found</p>
            <p className="text-sm text-muted-foreground mt-1">Your code looks clean. Keep up the great work!</p>
        </div>
      ) : (
        <Accordion type="multiple" className="w-full" defaultValue={['syntax', 'imports', 'logic']}>
          <ErrorCategory title="Syntax Errors" errors={syntax} icon={<AlertTriangle className="text-red-500" />} />
          <ErrorCategory title="Import Warnings" errors={imports} icon={<FileWarning className="text-yellow-500" />} />
          <ErrorCategory title="Logic Flaws" errors={logic} icon={<Lightbulb className="text-blue-400" />} />
        </Accordion>
      )}
    </aside>
  );
}
