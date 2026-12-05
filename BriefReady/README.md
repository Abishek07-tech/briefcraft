# BriefReady

BriefReady helps freelancers turn messy client requests into structured, evidence-backed project briefs and prioritised client questions.

## Prerequisites

- Node.js (v18+ recommended)
- npm

## Environment Setup

Copy the example environment files before running locally:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

## Install Dependencies

```bash
npm run install:all
```

## Local Development

Run both frontend and backend together from the repository root:

```bash
npm run dev
```

Or run them individually:

```bash
# Frontend (http://localhost:5173)
npm run dev:client

# Backend (http://localhost:5000)
npm run dev:server
```

## Build

```bash
npm run build
```

## Health Check

With the backend running, verify the API health endpoint:

```bash
curl http://localhost:5000/api/health
```

