# Nithya Shree M – Portfolio (React + Vite)

## Run in VS Code
1. Install Node.js (LTS) from nodejs.org
2. Open this folder in VS Code (File > Open Folder)
3. Terminal > New Terminal, then run:
   npm install
   npm run dev
4. Open the http://localhost:5173 link shown.

## Edit content
All text lives in src/data.js. Put your resume as public/resume.pdf.

## Publish as a link (only you can edit)
npm run build creates the dist folder. Upload dist to Netlify / Vercel / GitHub Pages.
Visitors only get the finished page; changes need your code AND your hosting login.
Use a strong password + 2-step verification on that account.

## Admin dashboard (private, only on your computer)
1. Run: npm run admin   (opens http://localhost:5173/admin.html)
2. Add or edit skills, projects, education, links, etc. and click "Save changes".
3. Your site updates instantly. A copy of the previous content is kept in src/content.backup.json.
4. To publish the changes: npm run build, then upload the dist folder again to Netlify.

The admin page is NOT included in the built site, so nobody online can open or change it.
It only works on your computer while npm run admin is running.
Your photo: replace public/photo.jpg. Your resume: replace public/resume.pdf.
