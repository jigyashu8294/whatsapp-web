# WhatsApp Web Clone — Submission-ready Starter Repo

This repository is a complete starter project for the WhatsApp Web Clone evaluation task.

## What's included
- **backend/** - Node.js + Express + Mongoose + Socket.IO backend
- **frontend/** - Next.js + TailwindCSS frontend that mimics WhatsApp Web layout
- **scripts/** - payload processor script to read sample webhook JSON files and upsert messages
- **.env.example** files with the required environment variables

## How to run locally (quick)
1. Create a MongoDB Atlas cluster and get the connection string.
2. Backend:
   - `cd backend`
   - copy `.env.example` to `.env` and fill `MONGODB_URI`
   - `npm install`
   - `npm run dev`
3. Frontend:
   - `cd frontend`
   - `npm install`
   - `npm run dev`
4. Open the frontend at `http://localhost:3000`.

## Notes
- Place sample webhook JSON files into `backend/sample_payloads/` and run:
  ```
  cd backend
  node scripts/process_payloads.js
  ```
  This will upsert messages into the `whatsapp.processed_messages` collection.
- The included code is ready to be pushed to GitHub. Edit environment values in `.env` before deploying.
