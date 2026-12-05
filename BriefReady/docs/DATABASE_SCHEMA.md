# BriefReady – Database Schema

## 1. Database Overview

**Database:** MongoDB Atlas  
**Database Type:** NoSQL Document Database  
**ODM:** Mongoose

BriefReady uses MongoDB to store project information, AI-generated requirement analysis, editable briefs, and client confirmation responses.

The database contains two main collections:

1. Projects
2. ClientAnswers

## 2. Database Collections

| Collection | Purpose |
|---|---|
| Projects | Stores project details, original client requests, analysis, and editable briefs |
| ClientAnswers | Stores client confirmations and answers to clarification requests |

## 3. Projects Collection

The Projects collection stores the main project information created by freelancers.

### Schema

| Field | Data Type | Description |
|---|---|---|
| _id | ObjectId | Unique project identifier |
| title | String | Project title |
| originalText | String | Original client request |
| analysis | Object | AI analysis results |
| brief | Object | Editable project brief |
| shareToken | String | Unique client sharing token |
| createdAt | Date | Project creation date |
| updatedAt | Date | Last update date |

### Analysis Object

The analysis object contains the AI-generated requirement analysis.

| Field | Data Type | Description |
|---|---|---|
| points | Array | Extracted requirements |
| vagueWords | Array | Identified vague words |
| assets | Array | Asset responsibilities |
| questions | Array | Prioritised clarification questions |

### Points Object

Each point represents one extracted requirement.

| Field | Data Type | Description |
|---|---|---|
| pointId | String | Unique requirement identifier |
| label | String | Confirmed, Unclear, or Missing |
| topic | String | Requirement topic |
| quote | String / Null | Exact client quote |
| note | String | Explanation of the requirement |

### VagueWords Object

| Field | Data Type | Description |
|---|---|---|
| word | String | Identified vague word |
| quote | String | Exact quote containing the word |

### Assets Object

| Field | Data Type | Description |
|---|---|---|
| asset | String | Asset name |
| owner | String | Client, Freelancer, or To be confirmed |

Default owner: **To be confirmed**

### Questions Object

| Field | Data Type | Description |
|---|---|---|
| text | String | Clarification question |
| wrongGuessCost | String | High, Medium, or Low |
| reason | String | Reason for asking the question |

### Brief Object

| Field | Data Type | Description |
|---|---|---|
| content | String | Editable project brief |
| checklist | Array | Project requirement checklist |
| updatedAt | Date | Last brief update |

## 4. ClientAnswers Collection

The ClientAnswers collection stores responses submitted by clients through their unique project-sharing links.

### Schema

| Field | Data Type | Description |
|---|---|---|
| _id | ObjectId | Unique answer identifier |
| projectId | ObjectId | Reference to Projects collection |
| pointId | String | Related requirement identifier |
| quote | String | Original client evidence |
| status | String | Confirmed or Answered |
| answerText | String | Client's response |
| answeredAt | Date | Response submission date |

## 5. Collection Relationship

One project can have multiple client answers.

```text
          PROJECTS
              |
              |
          _id (PK)
              |
              |
              v
        CLIENT ANSWERS
              |
              |
        projectId (FK)
```

### Relationship Explanation

- One project can contain multiple requirements.
- One project can receive multiple client answers.
- Each client answer belongs to a project.
- Each answer references the relevant requirement using pointId.

## 6. Sample MongoDB Documents

### Projects Document

```json
{
  "_id": "PROJECT_OBJECT_ID",
  "title": "Business Website",
  "originalText": "I need a modern and simple website for my business. Complete it ASAP.",
  "analysis": {
    "points": [
      {
        "pointId": "point_001",
        "label": "Confirmed",
        "topic": "Website requirement",
        "quote": "I need a modern and simple website for my business.",
        "note": "The client requested a business website."
      },
      {
        "pointId": "point_002",
        "label": "Unclear",
        "topic": "Design style",
        "quote": "modern and simple",
        "note": "The exact design expectations need clarification."
      },
      {
        "pointId": "point_003",
        "label": "Unclear",
        "topic": "Deadline",
        "quote": "ASAP",
        "note": "The exact delivery date is not specified."
      }
    ],
    "vagueWords": [
      {
        "word": "modern",
        "quote": "modern and simple"
      },
      {
        "word": "ASAP",
        "quote": "Complete it ASAP."
      }
    ],
    "assets": [
      {
        "asset": "logo",
        "owner": "To be confirmed"
      },
      {
        "asset": "images",
        "owner": "To be confirmed"
      }
    ],
    "questions": [
      {
        "text": "What design style do you prefer?",
        "wrongGuessCost": "High",
        "reason": "Design expectations need clarification."
      }
    ]
  },
  "brief": {
    "content": "Business website development project.",
    "checklist": [],
    "updatedAt": null
  },
  "shareToken": "RANDOM_SECURE_TOKEN",
  "createdAt": "2026-12-05T08:00:00.000Z",
  "updatedAt": "2026-12-05T08:00:00.000Z"
}
```

### ClientAnswers Document

```json
{
  "_id": "ANSWER_OBJECT_ID",
  "projectId": "PROJECT_OBJECT_ID",
  "pointId": "point_002",
  "quote": "modern and simple",
  "status": "answered",
  "answerText": "I prefer a minimal design with blue and white colours.",
  "answeredAt": "2026-12-05T10:00:00.000Z"
}
```

## 7. Database Indexes

Indexes improve database query performance.

| Collection | Field | Index Type |
|---|---|---|
| Projects | _id | Default |
| Projects | shareToken | Unique |
| Projects | createdAt | Descending |
| ClientAnswers | projectId | Ascending |
| ClientAnswers | pointId | Ascending |

## 8. Data Validation Rules

### Projects

- Project title cannot be empty.
- Original client request cannot be empty.
- Every requirement must have a valid classification.
- Evidence quotes must be validated against originalText.
- Asset responsibility defaults to To be confirmed.
- Share tokens must be unique.

### ClientAnswers

- projectId must reference an existing project.
- pointId must reference a requirement in that project.
- Answer text must be validated.
- Client responses must be associated with their original requirement.
- Answer submission time must be recorded.

## 9. Data Security

- MongoDB credentials must be stored in environment variables.
- Database access must happen through the backend.
- Public client links must use unpredictable random tokens.
- Share tokens must be validated before accessing project information.
- Never expose private project information through public endpoints.

## 10. Database Design Principles

1. Use separate collections for projects and client answers.
2. Keep related AI analysis data inside the project document.
3. Use ObjectId references between collections.
4. Use unique indexes for share tokens.
5. Validate data before database insertion.
6. Preserve original client quotes.
7. Store client answers without overwriting original evidence.

## 11. Final Database Goal

The database must maintain a reliable record of:

- Original client requests.
- AI-generated analysis.
- Evidence-backed requirements.
- Editable project briefs.
- Asset responsibilities.
- Prioritised questions.
- Client confirmation responses.

**Core Principle: Preserve the original request, store the analysis, and attach every client confirmation to its corresponding requirement.**