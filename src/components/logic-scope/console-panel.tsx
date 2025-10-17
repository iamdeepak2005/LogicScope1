'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Wand2, Loader2 } from 'lucide-react';
import { getAiSuggestions, type ExecutionResult } from '@/app/actions';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from '@/lib/utils';

type ConsolePanelProps = {
  code: string;
  language: 'python' | 'c' | 'java';
  executionResult: ExecutionResult | null;
  isExecuting: boolean;
};

export function ConsolePanel({ code, language, executionResult, isExecuting }: ConsolePanelProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);

  const handleGetSuggestions = async () => {
    setIsLoadingSuggestions(true);
    setSuggestions([]);
    try {
      const result = await getAiSuggestions(code, language);
      setSuggestions(result);
    } catch (error) {
      setSuggestions(['Failed to get AI suggestions. Please try again.']);
    } finally {
      setIsLoadingSuggestions(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-card">
        <Tabs defaultValue="output" className="flex-grow flex flex-col min-h-0">
            <div className="flex items-center px-4 pt-2 border-b">
                <TabsList>
                    <TabsTrigger value="output">Output</TabsTrigger>
                    <TabsTrigger value="ai-suggestions">AI Suggestions</TabsTrigger>
                </TabsList>
            </div>
            <TabsContent value="output" className="flex-grow p-4 min-h-0">
                <div className="relative h-full">
                    <ScrollArea className="absolute inset-0 bg-background/50 rounded-md border p-2">
                        {isExecuting && <p className="text-sm text-muted-foreground p-2">Running code...</p>}
                        {executionResult && (
                            <pre className="text-sm whitespace-pre-wrap p-2 font-code">
                                {executionResult.stdout && <code className="text-foreground/90">{executionResult.stdout}</code>}
                                {executionResult.stderr && <code className="text-red-500">{executionResult.stderr}</code>}
                            </pre>
                        )}
                        {!isExecuting && !executionResult && <p className="text-sm text-muted-foreground p-2">Click "Run" to execute the code.</p>}
                    </ScrollArea>
                </div>
            </TabsContent>
            <TabsContent value="ai-suggestions" className="flex-grow p-4 min-h-0 flex flex-col gap-2">
                 <div className="flex items-center justify-between flex-shrink-0">
                    <h3 className="text-md font-semibold">AI Suggestions</h3>
                    <Button onClick={handleGetSuggestions} disabled={isLoadingSuggestions} size="sm">
                    {isLoadingSuggestions ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <Wand2 className="mr-2 h-4 w-4" />
                    )}
                    Generate Suggestions
                    </Button>
                </div>
                <div className="relative flex-grow">
                    <ScrollArea className="absolute inset-0 bg-background/50 rounded-md border p-2">
                        {isLoadingSuggestions && <p className="text-sm text-muted-foreground p-2">Generating suggestions from AI...</p>}
                        {!isLoadingSuggestions && suggestions.length === 0 && (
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
            </TabsContent>
        </Tabs>
    </div>
  );
}
