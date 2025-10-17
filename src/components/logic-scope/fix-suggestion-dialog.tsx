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
import { useEffect, useRef } from 'react';
import type { editor } from 'monaco-editor';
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
  const editorRef = useRef<editor.IDiffEditor | null>(null);

  const handleEditorDidMount = (
    editor: editor.IDiffEditor,
    monaco: typeof import('monaco-editor')
  ) => {
    editorRef.current = editor;
    monaco.editor.defineTheme('logicscope-dark-diff', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#282c34',
        'diffEditor.insertedTextBackground': '#4a7a4a40',
        'diffEditor.removedTextBackground': '#ab39394d',
      },
    });
     monaco.editor.defineTheme('logicscope-light-diff', {
      base: 'vs',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#ffffff',
        'diffEditor.insertedTextBackground': '#99ff9940',
        'diffEditor.removedTextBackground': '#ff99994d',
      },
    });

    const originalModel = monaco.editor.createModel(originalCode, language);
    const modifiedModel = monaco.editor.createModel(suggestedCode, language);

    editor.setModel({
      original: originalModel,
      modified: modifiedModel,
    });
  };

  useEffect(() => {
    if (isOpen && editorRef.current) {
        const models = editorRef.current.getModel();
        if (models) {
            if (models.original.getValue() !== originalCode) {
                models.original.setValue(originalCode);
            }
            if (models.modified.getValue() !== suggestedCode) {
                models.modified.setValue(suggestedCode);
            }
        }
    }
  }, [isOpen, originalCode, suggestedCode]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[70vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>AI Fix Suggestion</DialogTitle>
          <DialogDescription>
            Review the changes proposed by the AI. The left side is the original code, the right is the suggested fix.
          </DialogDescription>
        </DialogHeader>
        <div className="flex-grow min-h-0">
            <Editor
                height="100%"
                original={originalCode}
                modified={suggestedCode}
                language={language}
                onMount={handleEditorDidMount}
                theme={theme === 'dark' ? 'logicscope-dark-diff' : 'logicscope-light-diff'}
                options={{
                    readOnly: true,
                    renderSideBySide: true,
                    automaticLayout: true,
                }}
            />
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
