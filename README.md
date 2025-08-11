# Viola-style 3D Character Interaction (Vite + React + three/fiber)

Live hover/press-to-play tones with a procedural bird (replace with your glTF).

## Local dev
```bash
npm i
npm run dev
```

## Deploy to GitHub Pages
1. Create a new GitHub repo (e.g. `viola-3d-starter`) and push this project.
2. Edit **vite.config.js** and set:
   ```js
   export default defineConfig({
     base: '/YOUR_REPO_NAME/'
   })
   ```
   Replace `YOUR_REPO_NAME` with your repo name.
3. Push to `main`. The included GitHub Action will build and publish to the `gh-pages` branch.
4. In your repo **Settings → Pages**, choose **Deploy from a branch** and select `gh-pages` / root (if not auto-selected).
5. Visit: `https://<your-username>.github.io/<YOUR_REPO_NAME>/`

## Notes
- For a user site (`<username>.github.io` as the repo), set `base: '/'`.
- If you add large textures/models, consider KTX2/Draco compression and lazy loading.
