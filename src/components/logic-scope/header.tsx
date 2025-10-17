'use client';
import { Sun, Moon, CodeXml, Play, Loader2 } from 'lucide-react';
import { useTheme } from '@/components/providers/theme-provider';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type HeaderProps = {
  language: string;
  setLanguage: (lang: 'python' | 'c' | 'java') => void;
  onRun: () => void;
  isExecuting: boolean;
};

export function EditorHeader({ language, setLanguage, onRun, isExecuting }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="flex items-center justify-between p-2 border-b bg-card z-10">
      <div className="flex items-center gap-4">
        <CodeXml className="w-8 h-8 text-primary" />
        <h1 className="text-xl font-bold font-headline text-foreground">LogicScope</h1>
      </div>
      <div className="flex items-center gap-4">
        <Button onClick={onRun} disabled={isExecuting}>
          {isExecuting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Play className="mr-2 h-4 w-4" />
          )}
          Run
        </Button>

        <Select value={language} onValueChange={setLanguage}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select language" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="python">Python</SelectItem>
            <SelectItem value="java">Java</SelectItem>
            <SelectItem value="c">C</SelectItem>
          </SelectContent>
        </Select>

        <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
          <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </Button>
      </div>
    </header>
  );
}