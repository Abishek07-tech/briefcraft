# BriefCraft AI

**AI-Powered Client Requirement Analysis and Clarification Platform**

BriefCraft AI helps freelancers turn unclear client project descriptions into structured, understandable, and actionable requirements before development begins.

Using Google Gemini AI, it analyzes project briefs, identifies missing information, detects ambiguous statements, and helps freelancers obtain clarification directly from clients through a shareable review page.

The goal is simple: reduce misunderstandings and establish clear project expectations before writing code.

## Core Features

### 1. AI-Powered Brief Analysis
Analyzes client project descriptions and extracts structured requirements using Google Gemini AI.

### 2. Requirement Classification
Categorizes extracted requirements into:
- **Confirmed:** Clearly specified requirements.
- **Unclear:** Requirements that need further explanation.
- **Missing:** Important details not provided in the brief.

### 3. Vague Word Detection
Identifies ambiguous expressions such as "modern", "fast", and "user-friendly" that need more specific definitions.

### 4. Wrong-Guess Cost
Highlights the potential consequences of making incorrect assumptions about unclear requirements.

### 5. Evidence-Backed Client Confirmation
Connects clarification questions to the original statements in the client's brief, providing context for every question.

### 6. Public Client Review Page
Allows freelancers to share a review link so clients can review requirements and provide clarification without accessing the private freelancer dashboard.

### 7. Client Confirmation and Responses
Enables clients to confirm requirements, correct misunderstandings, and answer clarification questions.

### 8. Updated Project Requirements
Reflects client responses in the freelancer's project view, helping establish a clearer understanding of the agreed project scope.

## How It Works

```text
1. Freelancer Creates a Project
              |
              v
2. Submits Client Project Brief
              |
              v
3. AI Analyzes the Description
              |
              v
4. Requirements Are Classified
       /          |          \
      v           v           v
  Confirmed     Unclear     Missing
                  |
                  v
          Wrong-Guess Cost
                  |
                  v
       Generate Client Review
                  |
                  v
         Share Review Link
                  |
                  v
          Client Reviews
                  |
                  v
      Confirms and Answers
                  |
                  v
       Requirements Updated
                  |
                  v
       Freelancer Reviews
```

## Technology Stack

| Technology | Purpose |
|---|---|
| Frontend | User interface |
| Backend | Application logic and APIs |
| MongoDB | Database |
| Google Gemini API | AI-powered requirement analysis |
| REST API | Frontend-backend communication |

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB
- Google Gemini API key
- Git

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/Abishek07-tech/briefcraft-ai.git
```

**2. Navigate to the project**

```bash
cd briefcraft-ai
```

**3. Install dependencies**

Install frontend and backend dependencies using the package manager configured in each application directory.

**4. Configure environment variables**

Create the required `.env` files.

Example:

```env
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
```

**5. Run the application**

Start the frontend and backend using the development scripts defined in their respective package configuration files.


**BriefCraft AI — Clarity Before Code.**
