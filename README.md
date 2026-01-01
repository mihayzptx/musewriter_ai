
# MuseScribe: AI Author's Studio

A professional-grade web tool for modern authors.

## Key Features
- **General Writing Tool**: High-focus, distraction-free serif editor.
- **AI Supporter**: Real-time story direction, structural analysis, and editing suggestions via Gemini 3 Pro.
- **Visual Mapping**: Automated character relationship flows (D3.js) and world map generation.
- **Bi-modal World Building**: 
  - *Fictional*: AI generates artistic parchment maps based on your text.
  - *Real World*: Gemini-powered geographic grounding for stories set in our world.

## How to Deploy
1. **Push to Git**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: MuseScribe Studio"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```
2. **Environment**:
   Ensure the `API_KEY` is provided in your deployment environment (e.g., Vercel or Netlify environment variables).

3. **Running Locally**:
   ```bash
   npm install
   npm run dev
   ```
