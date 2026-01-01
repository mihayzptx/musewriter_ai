
# MuseScribe: AI Author's Studio

## Deployment Instructions

### 1. Database Setup (Neon DB)
1. Log in to [Neon](https://neon.tech).
2. Open the **SQL Editor** in your project.
3. Run this command to create the storage table:
   ```sql
   CREATE TABLE IF NOT EXISTS stories (
     id TEXT PRIMARY KEY,
     data JSONB NOT NULL,
     last_modified BIGINT NOT NULL
   );
   ```

### 2. Deployment (Vercel)
1. Push this code to a GitHub repository.
2. Import the repository into Vercel.
3. Add these **Environment Variables** in Vercel settings:
   - `API_KEY`: Your Google Gemini API Key.
   - `DATABASE_URL`: Your Neon connection string.
4. Vercel will build the frontend and deploy the `api/sync.ts` as a serverless function automatically.

### 3. Local Development
1. Run `npm install`.
2. Run `npm run dev`.
   - *Note: Cloud sync will fail locally unless you have a `.env` file with a valid DATABASE_URL.*
