'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Wand2, Loader2 } from 'lucide-react';
import { getAiSuggestions } from '@/app/actions';

type ConsolePanelProps = {
  code: string;
  language: 'python' | 'c' | 'java';
};

export function ConsolePanel({ code, language }: ConsolePanelProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleGetSuggestions = async () => {
    setIsLoading(true);
    setSuggestions([]);
    try {
      const result = await getAiSuggestions(code, language);
      setSuggestions(result);
    } catch (error) {
      setSuggestions(['Failed to get AI suggestions. Please try again.']);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-64 border-t p-4 bg-card flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-md font-semibold">AI Suggestions</h3>
        <Button onClick={handleGetSuggestions} disabled={isLoading} size="sm">
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Wand2 className="mr-2 h-4 w-4" />
          )}
          Generate Suggestions
        </Button>
      </div>
      <ScrollArea className="flex-grow bg-background/50 rounded-md border p-2">
        {isLoading && <p className="text-sm text-muted-foreground p-2">Generating suggestions from AI...</p>}
        {!isLoading && suggestions.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-muted-foreground">Click "Generate Suggestions" to get AI-powered feedback.</p>
          </div>
        )}
        <ul className="space-y-3 p-2">
          {suggestions.map((suggestion, index) => (
            <li key={index} className="text-sm text-foreground/90 leading-relaxed">
              <span className="font-bold text-primary mr-2">&bull;</span>{suggestion}
            </li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  );
}
