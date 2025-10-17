'use client';

import Editor, { type OnChange, type OnMount } from '@monaco-editor/react';
import { useTheme } from '@/components/providers/theme-provider';
import type { editor } from 'monaco-editor';
import { type AnalysisResult } from '@/app/actions';
import { Loader2 } from 'lucide-react';
import { useEffect, useRef } from 'react';

type CodeEditorProps = {
  code: string;
  language: 'python' | 'c' | 'java';
  onCodeChange: (value: string | undefined) => void;
  analysis: AnalysisResult;
};

export function CodeEditor({ code, language, onCodeChange, analysis }: CodeEditorProps) {
  const { theme } = useTheme();
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);

  const handleEditorChange: OnChange = (value) => {
    onCodeChange(value);
  };

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monaco.editor.defineTheme('logicscope-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#282c34',
      },
    });
    monaco.editor.defineTheme('logicscope-light', {
        base: 'vs',
        inherit: true,
        rules: [],
        colors: {
          'editor.background': '#ffffff',
        },
    });
  };
  
  // This useEffect handles updating markers without changing the cursor position
  useEffect(() => {
    if (editorRef.current && window.monaco) {
        const monaco = window.monaco;
        const model = editorRef.current.getModel();
        if (model) {
            const lineCount = model.getLineCount();
            const isValidLine = (line: number) => line > 0 && line <= lineCount;

            const markers: editor.IMarkerData[] = [
                ...analysis.syntax.filter(e => isValidLine(e.line)).map(e => ({
                    startLineNumber: e.line,
                    endLineNumber: e.line,
                    startColumn: model.getLineFirstNonWhitespaceColumn(e.line) || 1,
                    endColumn: model.getLineLength(e.line) + 1,
                    message: e.message,
                    severity: monaco.MarkerSeverity.Error,
                })),
                ...analysis.imports.filter(e => isValidLine(e.line)).map(e => ({
                    startLineNumber: e.line,
                    endLineNumber: e.line,
                    startColumn: 1,
                    endColumn: model.getLineLength(e.line) + 1,
                    message: e.message,
                    severity: monaco.MarkerSeverity.Warning,
                })),
                ...analysis.logic.filter(e => isValidLine(e.line)).map(e => ({
                    startLineNumber: e.line,
                    endLineNumber: e.line,
                    startColumn: model.getLineFirstNonWhitespaceColumn(e.line) || 1,
                    endColumn: model.getLineLength(e.line) + 1,
                    message: e.message,
                    severity: monaco.MarkerSeverity.Info,
                })),
            ];
            monaco.editor.setModelMarkers(model, 'owner', markers);
        }
    }
  }, [analysis]);

  // This useEffect handles updating the code from external changes, preserving cursor
  useEffect(() => {
    if (editorRef.current && editorRef.current.getValue() !== code) {
        const currentState = editorRef.current.saveViewState();
        editorRef.current.setValue(code);
        if (currentState) {
            editorRef.current.restoreViewState(currentState);
        }
    }
  }, [code]);

  return (
    <div className="h-full w-full font-code">
      <Editor
        height="100%"
        language={language}
        value={code}
        onChange={handleEditorChange}
        onMount={handleEditorDidMount}
        theme={theme === 'dark' ? 'logicscope-dark' : 'logicscope-light'}
        loading={<div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin text-primary" /> <span className="ml-4 text-lg">Loading Editor...</span></div>}
        options={{
          fontSize: 14,
          fontFamily: '"Source Code Pro", monospace',
          minimap: { enabled: true },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          glyphMargin: true,
        }}
      />
    </div>
  );
}
