# Resume Studio Site

This directory contains the standalone landing page for Resume Studio. It is intentionally separate from the Electron/React app in `src/`.

Preview locally by opening `site/index.html`, or build a deployable static copy with:

```bash
npm run site:build
```

The build output goes to `site-dist/`, which is ignored because it is generated deployment output. The build also writes `sitemap.xml`, `robots.txt`, and `llms.txt` next to `index.html`.

The page is not published. This repository's GitHub Pages site is off. The URL the metadata uses, `https://xuqiwang.me/resume-terminal-studio/`, is the project-site address GitHub assigns because the user site `xuqiwang1.github.io` sets the custom domain `xuqiwang.me`. That path currently returns 404.
