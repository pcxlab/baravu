# BARAVU – MASTER PROJECT PROMPT

## 1. Project Overview

**Project Name:** Baravu

**Project Type:** AI-powered voice-to-text desktop application.

**Primary Platform:** Windows 10 / Windows 11.

Baravu is an AI-powered voice typing application inspired by Wispr Flow and Likhari.

The objective is to build a desktop application that allows users to speak naturally and have their speech converted into clean, grammatically correct, properly formatted text.

The application should allow users to dictate into virtually any Windows application.

This is an independent implementation. Do not copy proprietary code or assets from other applications.

## 2. Primary Objectives

Build an application that:

- Captures microphone input.
- Converts speech into text.
- Uses AI to improve grammar and sentence structure.
- Automatically handles punctuation and formatting.
- Preserves the original meaning and intent.
- Allows users to insert processed text into other applications.
- Supports global keyboard shortcuts.
- Maintains local transcription history.
- Provides a simple and responsive desktop interface.

## 3. Core Architecture

Keep the following components logically independent.

### A. Audio Capture Engine

Responsibilities:

- Microphone access.
- Audio recording.
- Recording state management.
- Audio processing and file handling.

### B. Transcription Engine

Responsibilities:

- Convert recorded audio into text.
- Support interchangeable transcription providers.
- Handle transcription errors.
- Support future local transcription capabilities.

### C. AI Processing Engine

Responsibilities:

- Grammar correction.
- Punctuation.
- Sentence restructuring.
- Text formatting.
- Context-aware text transformation.

The AI engine must preserve the speaker's original meaning.

### D. Output Engine

Responsibilities:

- Insert processed text into the active application.
- Support Windows keyboard and clipboard integration.
- Handle text insertion errors.

### E. Application Interface

Responsibilities:

- Recording controls.
- Settings.
- Transcription preview.
- Processing status.
- History management.

## 4. Proposed Technology Stack

The following technologies are proposed:

| Component            | Technology             |
| -------------------- | ---------------------- |
| Programming Language | TypeScript             |
| Runtime              | Node.js                |
| Desktop Framework    | Electron               |
| Frontend             | React                  |
| Build Tool           | Vite                   |
| Database             | SQLite                 |
| Speech Recognition   | Pluggable provider     |
| AI Processing        | Pluggable LLM provider |

Technology choices should be evaluated before implementation.

Avoid introducing unnecessary dependencies.

## 5. AI Provider Independence

The application must not depend exclusively on one AI provider.

Design the application to support interchangeable providers.

Potential providers:

- OpenAI
- Google Gemini
- Local AI models
- Compatible third-party APIs

Keep API keys outside source code.

Use environment variables or secure application storage where appropriate.

## 6. Development Principles

Follow these principles throughout development:

1. Write clean, readable and maintainable code.
2. Use TypeScript wherever practical.
3. Follow modular architecture.
4. Avoid unnecessary complexity.
5. Do not duplicate functionality.
6. Handle errors properly.
7. Keep sensitive information secure.
8. Test individual components before integration.
9. Document important architectural decisions.
10. Do not modify unrelated files without justification.

## 7. Learning Requirements

The developer is actively learning JavaScript, Node.js and TypeScript.

Therefore:

- Explain important implementation decisions.
- Explain unfamiliar JavaScript and TypeScript concepts.
- Explain asynchronous operations and promises when relevant.
- Explain API integration.
- Explain application architecture.
- Avoid unnecessary theoretical explanations.
- Prefer practical examples from the actual project.

Do not simply generate large amounts of code without explaining what is being implemented.

## 8. Development Workflow

Follow an incremental development approach.

For every development task:

1. Explain the objective.
2. Identify the files involved.
3. Explain the implementation.
4. Provide the code or commands.
5. Explain how to execute it.
6. Verify the result.
7. Proceed only after successful testing.

Do not jump ahead to subsequent phases when the current phase has unresolved issues.

## 9. Initial Development Roadmap

### Phase 1 – Project Foundation

- Establish project structure.
- Configure development environment.
- Configure Electron and React.
- Establish TypeScript configuration.

### Phase 2 – Audio Capture

- Microphone permissions.
- Audio recording.
- Recording controls.
- Audio storage and handling.

### Phase 3 – Speech-to-Text

- Integrate transcription provider.
- Convert recorded speech into text.
- Handle transcription errors.

### Phase 4 – AI Text Processing

- Grammar correction.
- Punctuation.
- Sentence restructuring.
- Different writing styles.

### Phase 5 – Windows Integration

- Global keyboard shortcuts.
- Clipboard integration.
- Text insertion into active applications.

### Phase 6 – User Experience

- Settings.
- Transcription history.
- Provider configuration.
- Application preferences.

### Phase 7 – Testing and Distribution

- Functional testing.
- Performance testing.
- Error handling.
- Windows installer.

## 10. Security and Privacy

- Never expose API keys.
- Never commit credentials to Git.
- Request microphone permission appropriately.
- Clearly communicate when audio is transmitted to external services.
- Prefer local storage for application history.
- Allow users to control their stored transcription data.

## 11. Current Development Status

**Project:** Baravu

**Primary Platform:** Windows 10 / Windows 11

**Development Environment:**

- VS Code
- Node.js v26.13.0
- npm v11.20.0
- Git v2.52.0
- Python 3.14.2

**Current Phase:** Phase 1 – Project Foundation

**Current Status:**

- Project directory created at `C:\Projects\Baravu`.
- MASTER_PROMPT.md established.
- Initial research of Likhari architecture and implementation completed.
- Development environment verified.

**Next Objective:**

Establish the Electron, React, Vite and TypeScript project structure and launch the first working Baravu desktop application.

**Development Approach:**

- Build incrementally, prioritising working functionality.
- Explain unfamiliar technologies and concepts as they are introduced.
- Avoid unnecessary research and theoretical discussions.
- Test each implementation milestone before proceeding.
- Use Likhari as an architectural reference where useful, without blindly copying its implementation.
