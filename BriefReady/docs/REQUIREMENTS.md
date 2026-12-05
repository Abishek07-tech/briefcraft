# BriefReady – Software Requirements Specification (SRS)

## 1. Introduction

### 1.1 Purpose

This document defines the functional and non-functional requirements of BriefReady.

It describes what the application must do, how users interact with it, and the expected system behaviour.

### 1.2 Product Scope

BriefReady is an AI-powered requirement analysis platform for freelancers and developers.

The application analyses client requests and converts them into structured project briefs by identifying:

- Confirmed requirements.
- Unclear requirements.
- Missing requirements.
- Vague words and expressions.
- Prioritised clarification questions.

It also provides an evidence-backed client confirmation workflow.

### 1.3 Intended Users

- Freelancers
- Freelance developers
- Software developers
- Small development teams
- Digital agencies

---

## 2. Functional Requirements

Functional requirements describe the operations and features the application must support.

### FR-01: Client Request Input

- The system shall allow freelancers to paste a client request.
- The system shall accept unstructured text.
- The system shall preserve the original client message.
- The system shall reject empty submissions.
- The system shall validate input before sending it for analysis.

### FR-02: AI Requirement Analysis

- The system shall send client requests to the Gemini API through the backend.
- The AI shall identify important requirements.
- The AI shall classify requirements into Confirmed, Unclear, and Missing.
- The AI shall generate structured JSON output.
- The system shall safely parse and validate AI responses.
- The system shall handle invalid AI responses.

### FR-03: Evidence Validation

- Every extracted quote shall be checked against the original client request.
- The system shall use exact text matching for quote validation.
- Invalid quotes shall not be accepted as supporting evidence.
- Requirements without valid evidence shall not be presented as confirmed.
- The original client message shall remain unchanged.

### FR-04: Requirement Classification

The system shall support three requirement categories.

**Confirmed**
- Information clearly provided by the client.
- Must include valid supporting evidence.

**Unclear**
- Information mentioned but requiring clarification.
- Must include the relevant client quote when available.

**Missing**
- Important information not provided by the client.
- Must not contain invented client quotes.
- Must be clearly identified as missing information.

### FR-05: Vague Word Detection

- The system shall identify vague expressions in client requests.
- Examples include Modern, Simple, Professional, and ASAP.
- The system shall display identified words.
- The system shall preserve the corresponding original quote.
- The frontend shall highlight identified words in the original text.

### FR-06: Editable Project Brief

- The system shall generate a project brief using confirmed requirements only.
- Unconfirmed information shall appear as "To be confirmed".
- The system shall generate a project checklist.
- Freelancers shall be able to edit the generated brief.
- The system shall save the edited brief.

### FR-07: Prioritised Client Questions

- The system shall generate clarification questions.
- Questions shall be based on unclear and missing requirements.
- Each relevant question shall have a Wrong-Guess Cost level.
- The system shall support High, Medium, and Low priority levels.
- Questions shall be sorted from High to Low.
- The frontend shall provide a Copy button.

### FR-08: Save and Reopen Projects

- The system shall save project information in MongoDB Atlas.
- The system shall store the original client request.
- The system shall store AI analysis results.
- The system shall store the editable brief.
- The system shall store client answers.
- Freelancers shall be able to view saved projects.
- Freelancers shall be able to reopen existing projects.

### FR-09: Wrong-Guess Cost

- The system shall identify the potential damage of incorrect assumptions.
- Each relevant gap shall receive High, Medium, or Low classification.
- The system shall provide a reason for the assigned priority.
- The system shall prioritise questions according to their potential impact.

### FR-10: Evidence-Backed Client Confirmation Loop

- The system shall generate a unique random token for each project-sharing link.
- The system shall allow clients to access the review page without creating an account.
- The client page shall display requirements and supporting quotes.
- Clients shall be able to confirm requirements or provide answers.
- The system shall save answers alongside the original evidence.
- The system shall associate each answer with its project and requirement.
- The freelancer shall be able to review client responses.
- The system shall update requirement status based on client confirmation.

---

## 3. Non-Functional Requirements

Non-functional requirements describe the quality, security, and performance expectations of the application.

### NFR-01: Performance

- The frontend shall provide a responsive user experience.
- API requests shall return results without unnecessary delays.
- The system shall handle AI processing failures gracefully.
- Database queries shall use appropriate indexes.

### NFR-02: Security

- Gemini API keys shall never be exposed in frontend code.
- Database credentials shall be stored in environment variables.
- Client sharing tokens shall be unpredictable.
- Public client links shall be validated before accessing project information.
- Incoming requests shall be validated.
- Error responses shall not expose sensitive information.

### NFR-03: Reliability

- The system shall handle Gemini API failures.
- Invalid JSON responses shall be handled safely.
- The system shall retry AI generation once when appropriate.
- Failed operations shall return meaningful error messages.
- Original client requests shall not be accidentally overwritten.

### NFR-04: Usability

- The interface shall be simple and easy to understand.
- Requirement categories shall be visually distinguishable.
- Original quotes shall be easy to identify.
- Freelancers shall be able to edit project briefs easily.
- Clients shall be able to review and answer requirements without creating an account.

### NFR-05: Maintainability

- Frontend and backend code shall be separated.
- Business logic shall be maintained in service modules.
- API routes and controllers shall have separate responsibilities.
- Reusable frontend components shall be maintained.
- The codebase shall follow consistent naming conventions.

### NFR-06: Compatibility

- The application shall support modern web browsers.
- The interface shall work on desktop and mobile screens.
- The frontend shall communicate with the backend through REST APIs.

### NFR-07: Data Integrity

- Original client requests shall be preserved.
- AI-generated evidence shall be validated.
- Client answers shall remain associated with their original requirements.
- Project information shall be stored consistently.
- Unconfirmed information shall never be silently converted into confirmed information.

---

## 4. Technology Requirements

| Component | Technology |
|---|---|
| Frontend | React + Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Backend | Node.js + Express |
| Database | MongoDB Atlas |
| AI Integration | Google Gemini API |
| Token Generation | Node.js Crypto |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Version Control | GitHub |

---

## 5. System Constraints

1. Gemini API access must happen through the backend.
2. AI-generated output must follow the expected JSON structure.
3. Evidence validation must happen before accepting analysis results.
4. Confirmed requirements must have valid supporting evidence.
5. Missing requirements must not be guessed.
6. Client confirmation links must use secure random tokens.
7. The initial application shall use MongoDB Atlas.
8. Roadmap features are excluded from the initial release.

---

## 6. User Requirements

### 6.1 Freelancer Requirements

The freelancer must be able to:

- Create a project.
- Paste a client request.
- Analyse client requirements.
- Review confirmed, unclear, and missing information.
- Identify vague words.
- Edit the generated project brief.
- Copy clarification questions.
- Review question priorities.
- Save and reopen projects.
- Share a client confirmation link.
- Review client answers.

### 6.2 Client Requirements

The client must be able to:

- Open a shared project link.
- Review extracted requirements.
- View original client quotes.
- Confirm requirements.
- Provide answers to unclear or missing requirements.
- Submit responses without creating an account.

---

## 7. AI Processing Requirements

The AI analysis engine must follow these rules:

1. Use only information available in the original client request.
2. Never invent client requirements.
3. Extract exact supporting quotes.
4. Separate confirmed, unclear, and missing information.
5. Identify vague expressions.
6. Generate relevant clarification questions.
7. Assign Wrong-Guess Cost levels.
8. Return structured JSON.
9. Never treat AI suggestions as client-provided information.
10. Allow the backend to validate all generated evidence.

---

## 8. Error Handling Requirements

The application shall handle the following situations:

| Situation | Expected Behaviour |
|---|---|
| Empty request | Display validation error |
| Invalid input | Reject the request |
| Very long request | Apply input limits |
| Gemini API failure | Display meaningful error |
| Invalid AI JSON | Retry once, then return an error |
| Invalid evidence quote | Reject invalid evidence |
| Database failure | Return an appropriate error |
| Invalid share token | Deny access |
| Empty client answer | Request valid input |
| Network failure | Display connection error |

---

## 9. Acceptance Criteria

The initial application will be considered functional when:

- [ ] A freelancer can paste a client request.
- [ ] AI analysis returns structured results.
- [ ] Requirements are classified correctly.
- [ ] Supporting quotes pass evidence validation.
- [ ] Vague words are identified and highlighted.
- [ ] An editable brief is generated.
- [ ] Clarification questions are generated and prioritised.
- [ ] Wrong-Guess Cost is displayed.
- [ ] Projects can be saved and reopened.
- [ ] Unique client confirmation links work.
- [ ] Clients can confirm requirements and submit answers.
- [ ] Client answers are saved with their original evidence.
- [ ] The application works in the deployed environment.

---

## 10. Out-of-Scope Requirements

The following features are not part of the initial development scope.

- Change Check.
- Gmail integration.
- WhatsApp integration.
- Project budget estimation.
- Development effort estimation.
- Suggestions box.
- Translator button.
- Matrix view and PDF export.

Optional features may be considered after the core application is completed.

---

## 11. Final Requirement Principle

BriefReady must distinguish between what the client actually said, what needs clarification, and what information is missing.

**Never guess. Preserve evidence. Confirm before development.**