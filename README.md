# chaozhiliang.github.io
Personal website and engineering portfolio

Static site with six main pages and four project pages. `assets/site.js` handles navigation and language; `assets/content.js` renders the data-driven pages; `assets/project.js` handles project pages and media tabs. `assets/content-local.js` provides the same content as `assets/content.json` for local `file:` previews. The welding and EV battery pages each include a CAD screenshot, photo and video. Interactive CAD and FEA assets are not yet included.
Project card text and project detail titles/descriptions come from `assets/content.json`; result figures, media tabs and publication or patent links are in the project HTML files. Local source videos, preview images and drafts are excluded from publication by `.gitignore`.
`MEDIA.md` lists the public URLs of every image and video currently used by the website. Git pushes transfer changed files; unchanged media is retained on GitHub Pages without being uploaded again.

For manual edits, start with [`EDITING_GUIDE.md`](EDITING_GUIDE.md).
Use `prepare-project-media.ps1` to make matched project images and a duration-preserving web video before uploading them to `assets/`.

## Content management
Open `/admin/` on the published website. The self-hosted CMS edits `assets/content.json` and uploads files to `assets/media/`. Connect before editing with a fine-grained GitHub personal access token restricted to this repository (Contents: Read and write). The token stays in browser memory and is never committed or saved to browser storage. Revoke it when no longer needed. The CMS does not require an OAuth server or a paid service. GitHub Pages must be enabled for main / root. This is not Decap CMS. Browser end-to-end testing and Pages availability still need verification.

## Languages
English and Simplified Chinese are available on all public pages. Use the sidebar switch or `?lang=en` / `?lang=zh`. Project pages keep the selected language when navigating. The CMS editing-language selector edits shared records with Chinese text under `zh`; URLs and images are shared, and missing Chinese strings fall back to English. Both languages publish in a single content commit.
