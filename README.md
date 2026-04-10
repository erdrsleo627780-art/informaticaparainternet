# EduTI - Deployment to Vercel

This project is ready to be deployed to Vercel.

## Deployment Steps

1. **Connect to Vercel**: You can connect your GitHub repository to Vercel.
2. **Environment Variables**: **CRITICAL**: You must add the following environment variable in the Vercel Dashboard:
   - `GEMINI_API_KEY`: Your Google Gemini API Key.
3. **Build Settings**:
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`

## SPA Routing

A `vercel.json` file has been added to handle Single Page Application (SPA) routing, ensuring that all routes are correctly redirected to `index.html`.
