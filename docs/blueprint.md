# **App Name**: LogicScope

## Core Features:

- Real-time Code Analysis: Detects syntax, import, and logic errors in Python, C, and Java as the user types, using a backend service (FastAPI or Node.js).
- Multi-Language Support: Supports syntax highlighting and error detection for Python, C, and Java.
- Theming: Provides both dark and light themes, similar to VS Code and JetBrains IDEs.
- Error Highlighting: Highlights errors inline within the editor, and shows categorized warnings in a sidebar, including descriptive tooltips.
- AI Code Suggestions: Offers AI-powered suggestions for code optimization and logic correction, as a tool to make code suggestions, using OpenAI, Gemini, or a local LLM. This is a toggleable feature in the UI.

## Style Guidelines:

- Background color: Dark, desaturated blue-gray (#282c34) to provide contrast with the code and other UI elements.
- Primary color: Cyan (#61AFEF) to highlight keywords, variables, and important UI elements.
- Accent color: Magenta (#C678DD) for interactive elements and subtle emphasis.
- Font: 'Inter' sans-serif for code, UI text and other elements; Inter's neutral design pairs well with technical content.
- Code Font: 'Source Code Pro' monospace, to create a sharp visual difference to UI and regular texts, while ensuring proper spacing and layout.
- Full-screen editor with auto-resizing panels for console and sidebar.
- Minimalist icons for theme toggle and other controls.
- Subtle transitions for theme switching and panel resizing.