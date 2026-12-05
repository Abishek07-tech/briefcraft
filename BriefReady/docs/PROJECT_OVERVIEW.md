# BriefReady

**Turn vague client requests into clear, evidence-backed project briefs.**

## 1. Project Overview

BriefReady is an AI-powered requirement analysis platform designed for freelancers and developers.

It helps freelancers understand client requirements before starting a project by converting unstructured client messages into structured, evidence-backed project briefs.

Users can paste a client's request and receive:

- Confirmed requirements
- Unclear requirements
- Missing requirements
- Vague word detection
- Exact client quotes as evidence
- Prioritised clarification questions
- An editable project brief

BriefReady focuses on reducing misunderstandings between freelancers and clients by ensuring that requirements are clarified instead of guessed.

## 2. Problem Statement

Freelancers frequently receive vague and incomplete project requests from clients.

For example:

> I need a modern and simple website for my business. Make it professional and complete it ASAP.

This request creates several questions:

- What type of website does the client need?
- What does modern mean?
- Which pages should be included?
- Who will provide the images and content?
- What is the actual deadline?

Without clarification, freelancers may make incorrect assumptions, resulting in misunderstandings, additional work, and client disputes.

**BriefReady solves this problem by identifying what is confirmed, unclear, and missing from the original client request.**

## 3. Project Objectives

- Analyse unstructured client messages.
- Separate confirmed, unclear, and missing requirements.
- Connect every finding to an exact client quote.
- Identify vague words and expressions.
- Generate editable project briefs.
- Create prioritised clarification questions.
- Allow clients to confirm requirements through a shareable link.
- Maintain evidence-backed project information.

## 4. Core Features

### 4.1 AI Requirement Analysis

Analyse the original client request and classify requirements into three categories:

- Confirmed
- Unclear
- Missing

Each finding includes its supporting client quote.

### 4.2 Vague Word Detection

Identify vague expressions such as:

- Modern
- Simple
- Professional
- ASAP
- User-friendly

Highlight these words in the original client message.

### 4.3 Editable Project Brief

Generate an editable brief using confirmed requirements.

Unconfirmed details remain marked as **To be confirmed**.

### 4.4 Prioritised Client Questions

Generate clarification questions based on unclear and missing requirements.

Provide a copy option so freelancers can easily send questions to clients.

## 5. Unique Features

### 5.1 Wrong-Guess Cost

Classify the potential cost of making incorrect assumptions.

- High
- Medium
- Low

Prioritise questions from High to Low.

### 5.2 Asset Responsibility Matrix

Identify responsibility for project assets.

| Asset | Responsibility |
|---|---|
| Content | To be confirmed |
| Logo | To be confirmed |
| Images | To be confirmed |
| Hosting | To be confirmed |

Responsibilities must not be guessed.

### 5.3 Evidence-Backed Client Confirmation Loop

Generate a unique, secure shareable link for each project.

Clients can:

- View requirements and supporting quotes.
- Confirm existing requirements.
- Provide missing information.
- Answer clarification questions.

Client responses are saved alongside the original evidence and reflected in the freelancer's project view.

## 6. Technology Stack

| Category | Technology |
|---|---|
| Frontend | React + Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Backend | Node.js + Express |
| Database | MongoDB Atlas |
| AI Integration | Google Gemini API |
| Secure Client Links | Node.js Crypto |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Version Control | GitHub |

**Why this stack?**

We already work with the MERN stack, so we can spend more time building the actual product instead of learning an entirely new technology stack.

## 7. Application Architecture

```text
                 USER
                   |
                   v
             REACT FRONTEND
                   |
              REACT ROUTER
                   |
                   v
             EXPRESS API
                   |
          +--------+--------+
          |                 |
          v                 v
      GEMINI API        MONGODB ATLAS
          |                 |
          v                 v
    REQUIREMENT          PROJECTS
      ANALYSIS          CLIENT ANSWERS
          |
          v
    EVIDENCE VALIDATION
          |
          v
     STRUCTURED BRIEF
          |
          v
     CLIENT REVIEW LINK
```

## 8. Project Workflow

1. Freelancer creates a new project.
2. Freelancer pastes the original client request.
3. Gemini analyses the request.
4. Backend validates extracted quotes against the original text.
5. Requirements are classified into Confirmed, Unclear, and Missing.
6. Vague words are highlighted.
7. Brief and clarification questions are generated.
8. Freelancer reviews and edits the brief.
9. Freelancer generates a secure client confirmation link.
10. Client reviews requirements and submits answers.
11. Freelancer reviews the updated project information.

## 9. Target Users

- Freelancers
- Freelance web developers
- Software developers
- Small development teams
- Digital agencies

## 10. Development Scope

The initial version focuses on the following:

- AI requirement analysis
- Evidence validation
- Vague word detection
- Editable project briefs
- Prioritised client questions
- Wrong-Guess Cost
- Asset Responsibility Matrix
- Client confirmation workflow
- Project saving and reopening

## 11. Future Roadmap

The following features are outside the initial development scope:

- Change Check
- Gmail integration
- WhatsApp integration
- Project budget estimation
- Development effort estimation

## 12. Deployment

| Application | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Source Code | GitHub |

The deployed application will provide a live demonstration link for users and hackathon judges.

## 13. Project Status

**Status:** Initial Development

**Development Approach:** Incremental feature-based development.

The project starts with the AI analysis engine and evidence validation, followed by the frontend, project management, and client confirmation workflow.

## 14. Main Principle

**Never guess what the client wants. Every requirement should have evidence or remain unconfirmed.**