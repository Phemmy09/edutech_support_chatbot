# EduTech Support Portal - Technical Details

This document outlines the technical implementation and architecture of the EduTech Support Portal designed for Babcock University CODEL and ABU-DLC students.

## Architecture & Technology Stack

The application is built using a lightweight, vanilla front-end stack without the overhead of modern reactive frameworks like React or Vue. 

- **HTML5:** Semantic structure including a dedicated `<template>` element (`#onboarding-form-template`) to cleanly inject the onboarding form into the DOM dynamically.
- **Vanilla CSS3:** Custom styling for layout, animations, "glassmorphism" effects, and responsive design, managed in `styles.css`.
- **Vanilla JavaScript (ES6+):** Pure DOM manipulation, event handling, and state management encapsulated within `DOMContentLoaded` in `script.js`.
- **External Libraries (via CDN):**
  - **FontAwesome:** For UI icons (e.g., student, chat, close icons).
  - **Google Fonts (Inter):** Clean, modern typography.
  - **Marked.js:** A markdown parser to format responses returning from the chatbot logic.
  - **DOMPurify:** HTML sanitizer to ensure that markdown rendered responses are secure and protect against XSS (Cross-Site Scripting) attacks before injection into the DOM.

## Core Features and JavaScript Implementation

### State Management
The state is kept simple on the client-side using JavaScript variables:
- `isWidgetOpen` (boolean): Tracks if the chat toggle is open or closed.
- `studentDetails` (object/null): Stores the form inputs (Full Name, Email, Phone, Institution, Enquiry Type).
- `sessionId` (string): A randomly generated string using `Math.random().toString(36)` to maintain conversation continuity with the backend.

### Onboarding Flow
1. **Form Injection:** When the widget is opened, an onboarding form cloned from the HTML `<template>` is appended.
2. **Validation:** Basic client-side validation requires all fields.
3. **Transition to Chat:** Upon submission, the form hides and the `chatInputArea` is revealed, posting an introductory automated system message.

### Backend Integration
- **Platform:** Uses **n8n** as the backend automation framework. The client sends a `POST` request to an exposed n8n webhook URL:
  `https://n8n.edutechconnect.org/webhook/82122c8e-bf16-4538-b546-83d855d45c1f`
- **Payload Structure:** 
  ```json
  {
      "sessionId": "randomly generated string",
      "userDetails": {
          "fullName": "...",
          "email": "...",
          "phone": "...",
          "institution": "...",
          "enquiry": "..."
      },
      "message": "User's message content"
  }
  ```
- **Response Handling:** The frontend robustly handles responses depending on standard payload shapes returning from n8n (accepting strings, object properties named `response`, `message`, `output`, `text`, or even an array footprint) to adapt broadly to pipeline outputs.

### UI Enhancements
- **Typing Indicator**: When waiting for a response from the n8n webhook, a typing indicator (featuring 3 animated dot elements) mimics human interaction.
- **Auto-scroll**: A custom helper (`scrollToBottom()`) invokes the `smooth` behavior API to keep the user's latest interaction at the bottom of the visible chat container.
- **Escape HTML Utilities:** User messages use an `escapeHTML` helper to convert characters like `<`, `>`, `&` into HTML entities to guarantee no malicious input breaks the layout or executes un-sanitized code before submission.
