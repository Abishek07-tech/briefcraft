# BriefReady – System Architecture

## 1. Architecture Overview

BriefReady follows a client-server architecture with a React frontend, Node.js + Express backend, MongoDB database, and Google Gemini AI integration.

The application is divided into four main layers:

1. Presentation Layer – React frontend.
2. Application Layer – Node.js + Express backend.
3. AI Processing Layer – Gemini API and evidence validation.
4. Data Layer – MongoDB Atlas.

Each layer has a separate responsibility to keep the application modular and maintainable.

## 2. High-Level Architecture

```text
                 FREELANCER / CLIENT
                         |
                         v
                 REACT FRONTEND
                    (Vite)
                         |
                    React Router
                         |
                         v
                  EXPRESS BACKEND
                         |
              +----------+----------+
              |          |          |
              v          v          v
          PROJECT     ANALYSIS    CLIENT
         CONTROLLER  CONTROLLER  CONTROLLER
              |          |          |
              v          v          v
          PROJECT    GEMINI AI   CLIENT LINK
          SERVICE     SERVICE      SERVICE
                         |
                         v
                    GEMINI API
                         |
                         v
                 AI ANALYSIS RESULT
                         |
                         v
                 EVIDENCE VALIDATION
                         |
                         v
                 STRUCTURED ANALYSIS
                         |
                         v
                   MONGODB ATLAS
```

## 3. Frontend Architecture

**Technology:** React + Vite + Tailwind CSS + React Router

The frontend provides separate interfaces for freelancers and clients.

### Main Pages

| Page | Responsibility |
|---|---|
| Dashboard | Display saved projects |
| NewProject | Enter client requirements |
| ProjectDetails | View analysis and project brief |
| ClientReview | Allow clients to confirm requirements |

### Frontend Components

| Component | Responsibility |
|---|---|
| Layout | Common application layout |
| Analysis | Display requirement analysis |
| Brief | Display and edit project brief |
| Questions | Display prioritised questions |
| Common | Reusable UI components |

### Frontend Services

Frontend services communicate with backend REST APIs.

They handle:
- Creating projects.
- Submitting client requests.
- Retrieving analysis results.
- Updating project briefs.
- Retrieving client confirmation details.
- Submitting client answers.

## 4. Backend Architecture

**Technology:** Node.js + Express.js

The backend handles application logic, AI communication, evidence validation, database operations, and client confirmation.

### Backend Layers

| Layer | Responsibility |
|---|---|
| Routes | Define API endpoints |
| Controllers | Handle HTTP requests and responses |
| Services | Implement business logic |
| Models | Define MongoDB data structures |
| Middleware | Handle validation and errors |
| Config | Configure database and Gemini |
| Validators | Validate incoming data |
| Utils | Shared helper functions |

### Backend Request Flow

```text
HTTP REQUEST
     |
     v
   ROUTE
     |
     v
 CONTROLLER
     |
     v
  SERVICE
     |
     v
 DATABASE / GEMINI API
     |
     v
 CONTROLLER
     |
     v
HTTP RESPONSE
```

## 5. AI Analysis Architecture

**Technology:** Google Gemini API

The AI analysis engine converts unstructured client messages into structured requirements.

### Analysis Flow

```text
Original Client Request
          |
          v
   Input Validation
          |
          v
    Gemini Prompt
          |
          v
     Gemini API
          |
          v
   JSON Analysis Result
          |
          v
    JSON Parsing
          |
          v
   Evidence Validation
          |
          v
   Structured Analysis
          |
          v
     Save to MongoDB
```

### AI Analysis Responsibilities

- Identify confirmed requirements.
- Identify unclear requirements.
- Identify missing requirements.
- Detect vague words.
- Extract exact client quotes.
- Generate clarification questions.
- Estimate Wrong-Guess Cost.
- Identify asset responsibilities without guessing.

### Evidence Validation

AI-generated quotes must be checked against the original client request.

Validation rules:

1. Every evidence quote must exist in the original text.
2. Invalid quotes must not be accepted as evidence.
3. Requirements without evidence must not be presented as confirmed.
4. Missing information must remain unconfirmed.
5. AI output must follow the expected JSON structure.

## 6. Database Architecture

**Technology:** MongoDB Atlas

MongoDB stores project information and client confirmation responses.

### Collections

**1. Projects**

Stores freelancer project information.

Main fields:

- title
- originalText
- analysis
- brief
- shareToken
- createdAt
- updatedAt

**2. ClientAnswers**

Stores client confirmation responses.

Main fields:

- projectId
- pointId
- quote
- status
- answerText
- answeredAt

### Database Relationship

```text
       PROJECTS
           |
           | One Project
           |
           v
      CLIENT ANSWERS
           |
           | Multiple Answers
           v
      Confirmation Data
```

A project can have multiple client answers associated with its requirements.

## 7. Client Confirmation Architecture

The client confirmation system allows clients to review requirements without creating an account.

### Workflow

```text
Freelancer Creates Project
          |
          v
   Generate Random Token
          |
          v
    Save Token in MongoDB
          |
          v
   Generate Shareable URL
          |
          v
    Client Opens Link
          |
          v
   Validate Share Token
          |
          v
    Display Requirements
          |
          v
    Client Confirms
    or Provides Answer
          |
          v
    Save Client Answer
          |
          v
    Update Project View
```

### Security Responsibilities

- Generate unpredictable random tokens using Node.js Crypto.
- Validate tokens before displaying project information.
- Never expose the Gemini API key in frontend code.
- Validate client-submitted answers.
- Do not expose unrelated project information through public links.

## 8. Asset Responsibility Architecture

The Asset Responsibility Matrix identifies who provides project assets.

Assets include:

- Content
- Logo
- Images
- Hosting

Each asset has one of three responsibility values:

- Client
- Freelancer
- To be confirmed

The default responsibility is always **To be confirmed**.

The system must not automatically assign responsibility without supporting information or client confirmation.

## 9. Application Deployment Architecture

| Component | Deployment Platform |
|---|---|
| React Frontend | Vercel |
| Express Backend | Render |
| Database | MongoDB Atlas |
| Source Code | GitHub |
| AI Processing | Google Gemini API |

### Production Request Flow

```text
              USER
               |
               v
          VERCEL
        React Frontend
               |
               v
           RENDER
       Express Backend
               |
        +------+------+
        |             |
        v             v
    GEMINI API   MONGODB ATLAS
```

## 10. Security Architecture

Security measures include:

- Environment variables for API keys and database credentials.
- Backend-only Gemini API access.
- Input validation.
- Error-handling middleware.
- Secure random client share tokens.
- Share-token validation.
- Restricted public client access.
- Safe handling of AI-generated responses.

## 11. Architecture Principles

BriefReady follows these development principles:

1. Separation of concerns – Each layer has a specific responsibility.
2. Modularity – Features are divided into reusable modules.
3. Evidence-first processing – Every confirmed requirement needs supporting evidence.
4. Data consistency – Client answers remain associated with their original requirements.
5. Security – Sensitive information stays on the backend.
6. Maintainability – Business logic remains separate from HTTP handling.
7. Scalability – New features can be added without redesigning the entire application.

## 12. Final Architecture Goal

BriefReady should provide a reliable workflow where:

- Freelancers understand client requirements.
- AI identifies unclear and missing information.
- Evidence supports every confirmed requirement.
- Clients can clarify requirements through secure links.
- Project information remains organised and accessible.

**Core Architecture Principle: AI analyses, the backend validates, MongoDB stores, and the user confirms.**