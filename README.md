# Wedding Invitation (React + Vite)

## Edit details
Change names, date, venue and map text in `src/config.js`.
Put your couple photo at `public/couple.jpg` (portrait photo looks best).

## Run locally
    npm install
    npm run dev

## Push to GitHub
    git init
    git add .
    git commit -m "Wedding invitation"
    git branch -M main
    git remote add origin https://github.com/<your-username>/wedding-invitation.git
    git push -u origin main

## Publish on Cloudflare Pages
1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git.
2. Pick the `wedding-invitation` repo.
3. Framework preset: Vite (or set manually)
   - Build command: `npm run build`
   - Build output directory: `dist`
4. Save and Deploy. You get a `https://<name>.pages.dev` link.
Every `git push` after that redeploys automatically.
