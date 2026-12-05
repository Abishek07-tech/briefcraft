# BriefReady – Features Documentation

## 1. Overview

BriefReady provides an AI-powered requirement analysis workflow that helps freelancers understand client requests before starting development.

The application identifies confirmed, unclear, and missing requirements using evidence from the original client message.

Features are divided into three categories:

1. Must Build (Core Features)
2. Main Unique Features
3. Small Extras (Only if Time Is Left)

Roadmap features are documented separately and will not be included in the initial implementation.

---

## 2. Must Build (Core Features)

These features are essential for the first working version of BriefReady.

### 2.1 Paste Request View

**Description:**

Allows freelancers to paste one client request and review the original message alongside the AI-generated analysis.

**Expected Behaviour:**

- Provide a text input area for the client request.
- Display the original text.
- Show the generated review next to the original text.
- Allow users to analyse the submitted request.

### 2.2 Confirmed / Unclear / Missing

**Description:**

Classifies each extracted requirement into one of three categories.

**Categories:**

- Confirmed – Clearly mentioned by the client.
- Unclear – Mentioned by the client but needs clarification.
- Missing – Important information not provided by the client.

**Expected Behaviour:**

- Display a classification label for each point.
- Show the exact quoted phrase from the client.
- Allow users to identify the evidence behind each requirement.
- Highlight the corresponding quote in the original request when a point is selected.

### 2.3 Vague Word Flagging

**Description:**

Identifies words and expressions that have no clear meaning without additional context.

**Examples:**

- Modern
- Simple
- Professional
- ASAP
- User-friendly

**Expected Behaviour:**

- Identify vague words in the client request.
- Highlight identified words in the original text.
- Display the corresponding quoted phrase.
- Help freelancers understand which expressions require clarification.

### 2.4 Editable Brief and Checklist

**Description:**

Generates an editable project brief using confirmed client details.

**Expected Behaviour:**

- Generate the brief using confirmed information only.
- Display incomplete details as "To be confirmed".
- Generate a project checklist.
- Allow freelancers to edit the generated brief.
- Preserve the distinction between confirmed and unconfirmed information.

### 2.5 Prioritised Client Questions

**Description:**

Generates a short list of clarification questions that freelancers can send to clients.

**Expected Behaviour:**

- Generate questions from unclear and missing requirements.
- Display questions in priority order.
- Provide a Copy button.
- Help freelancers collect important information before development.

### 2.6 Save and Reopen Project

**Description:**

Allows freelancers to save their analysed projects and access them later.

**Expected Behaviour:**

- Save the original client request.
- Save the generated analysis.
- Save the editable brief.
- Save client answers.
- Display saved projects in a project list.
- Allow users to reopen existing projects.

---

## 3. Main Unique Features

These features make BriefReady different from a basic AI requirement analysis tool.

### 3.1 Evidence-Backed Client Confirmation Loop

**Description:**

Allows freelancers to share project requirements with clients through a unique link.

Clients can review each requirement, confirm it, or provide an answer.

**Expected Behaviour:**

1. Freelancer generates a unique shareable project link.
2. Client opens the link without creating an account.
3. Client views the requirements and their original quotes.
4. Client confirms a requirement or provides an answer.
5. The answer is saved next to the original quote.
6. Freelancer can review the updated information.
7. The corresponding requirement status is updated based on the client's response.

**Main Goal:**

Maintain a clear record of what the client originally said and what the client subsequently confirmed.

### 3.2 Wrong-Guess Cost

**Description:**

Identifies the potential damage caused by making an incorrect assumption about an unclear or missing requirement.

**Priority Levels:**

| Level | Meaning |
|---|---|
| High | Incorrect assumptions may cause major rework or misunderstanding |
| Medium | Incorrect assumptions may cause moderate changes |
| Low | Incorrect assumptions may cause minor changes |

**Expected Behaviour:**

- Assign High, Medium, or Low to each relevant gap.
- Generate a reason for each priority.
- Display the priority beside the related question.
- Sort questions from High to Low priority.

**Main Goal:**

Help freelancers clarify the most important requirements first.

---

## 4. Small Extras (Only If Time Is Left)

These features are optional and will only be developed after the core application works.

### 4.1 Suggestions

**Description:**

Provides additional ideas that may help freelancers improve a project.

**Expected Behaviour:**

- Display suggestions in a separate section.
- Clearly label every suggestion as "Suggestion, not from the client".
- Keep suggestions separate from confirmed client requirements.
- Never present AI suggestions as client-provided information.

### 4.2 Translator Button

**Description:**

Provides translated views for clients who communicate in different languages.

**Supported Languages:**

- Tamil
- Hindi
- Tanglish

**Expected Behaviour:**

- Provide a translator button.
- Display a translated view of the client request.
- Help clients understand requirements in their preferred language.
- Preserve the original client request separately.

### 4.3 Matrix View and PDF Export

**Description:**

Displays the project review in a structured table and allows users to download it as a PDF.

**Expected Behaviour:**

- Display requirements in a clean matrix/table format.
- Include classification labels and supporting quotes.
- Include relevant clarification information.
- Allow users to export the review as a PDF.

---

## 5. Roadmap Only (Not Built)

These features are planned for future development and are excluded from the initial version.

### 5.1 Change Check

Compares later client messages with the previously confirmed project brief to identify changes.

### 5.2 Gmail / WhatsApp Connections

Allows users to import client messages automatically from supported communication platforms.

### 5.3 Budget and Effort Tools

Provides estimated project cost and development time based on project requirements.

---

## 6. Feature Priority Summary

| Feature | Category | Priority |
|---|---|---|
| Paste Request View | Core | Must Build |
| Confirmed / Unclear / Missing | Core | Must Build |
| Vague Word Flagging | Core | Must Build |
| Editable Brief and Checklist | Core | Must Build |
| Prioritised Client Questions | Core | Must Build |
| Save and Reopen Project | Core | Must Build |
| Client Confirmation Loop | Unique | Must Build |
| Wrong-Guess Cost | Unique | Must Build |
| Suggestions | Extra | Optional |
| Translator Button | Extra | Optional |
| Matrix View and PDF Export | Extra | Optional |
| Change Check | Roadmap | Not Built |
| Gmail / WhatsApp Connections | Roadmap | Not Built |
| Budget and Effort Tools | Roadmap | Not Built |

---

## 7. Development Rules

1. Complete all core features before optional extras.
2. Build the AI analysis engine before the main UI.
3. Every confirmed requirement must have an exact supporting client quote.
4. Never guess missing client information.
5. Keep AI suggestions separate from client-provided information.
6. Client answers must remain connected to their original requirements.
7. Wrong-Guess Cost must help prioritise clarification questions.
8. Roadmap features must not be included in the initial implementation.

---

## 8. Final Product Goal

BriefReady should help freelancers move from vague client messages to clear, evidence-backed project briefs.

**Core Principle: Understand first, confirm requirements, and develop with confidence.**