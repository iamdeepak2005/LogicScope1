'use client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import Editor from '@monaco-editor/react';
import { useTheme } from '@/components/providers/theme-provider';
import { type Language } from '@/app/page';

type FixSuggestionDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  originalCode: string;
  suggestedCode: string;
  onConfirm: () => void;
  language: Language;
};

export function FixSuggestionDialog({
  isOpen,
  onClose,
  originalCode,
  suggestedCode,
  onConfirm,
  language,
}: FixSuggestionDialogProps) {
  const { theme } = useTheme();

  const editorTheme = theme === 'dark' ? 'logicscope-dark' : 'logicscope-light';
  const editorOptions = { 
    readOnly: true, 
    minimap: { enabled: false },
    wordWrap: 'on' as const
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[70vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>AI Fix Suggestion</DialogTitle>
          <DialogDescription>
            Review the changes proposed by the AI. The left side is the original code, the right is the suggested fix.
          </DialogDescription>
        </DialogHeader>
        <div className="flex-grow min-h-0 grid grid-cols-2 gap-4">
            <div className="h-full border rounded-md">
                 <Editor
                    height="100%"
                    language={language}
                    value={originalCode}
                    theme={editorTheme}
                    options={editorOptions}
                />
            </div>
            <div className="h-full border rounded-md">
                <Editor
                    height="100%"
                    language={language}
                    value={suggestedCode}
                    theme={editorTheme}
                    options={editorOptions}
                />
            </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onConfirm}>Apply Fix</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
