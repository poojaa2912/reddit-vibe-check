# Reddit Vibe Check

A full-stack web application that analyzes the sentiment of posts from a Reddit subreddit and displays the results in a clean dashboard.

## Features

- Analyze any subreddit
- Fetch Reddit posts
- Sentiment analysis using the `sentiment` npm package
- Positive, negative, and neutral classification
- Sentiment distribution
- Display analyzed posts
- Show post score and author
- Open posts directly on Reddit
- Responsive UI
- Error handling for unavailable Reddit requests
- Fallback handling when Reddit rate-limits requests

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS

### Backend

- Node.js
- Express
- TypeScript
- CORS
- Sentiment

### APIs

- Reddit RSS / Reddit public endpoints

## Project Structure

```text
reddit-vibe-check/
│
├── backend/
│   ├── src/
│   │   └── server.ts
│   ├── package.json
│   └── tsconfig.json
│
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   └── ...
│
├── public/
├── frontend/
├── package.json
├── package-lock.json
├── vite.config.ts
├── tsconfig.json
├── .gitignore
└── README.md