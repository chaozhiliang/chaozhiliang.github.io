# chaozhiliang.github.io
Personal website and engineering portfolio

Static site, seven pages. Editorial-inspired custom layout. No external runtime dependencies. CAD and FEA assets are not yet included. Enable GitHub Pages from main / root if not already configured.

## Content management
Open `/admin/` on the published website. The self-hosted CMS edits `assets/content.json` and uploads files to `assets/media/`. Connect before editing with a fine-grained GitHub personal access token restricted to this repository (Contents: Read and write). The token stays in browser memory and is never committed or saved to browser storage. Revoke it when no longer needed. The CMS does not require an OAuth server or a paid service. GitHub Pages must be enabled for main / root. This is not Decap CMS. Browser end-to-end testing and Pages availability still need verification.

## Languages
English and Simplified Chinese are available on all seven public pages. Use the header switch or `?lang=en` / `?lang=zh`. The CMS editing-language selector edits shared records with Chinese text under `zh`; URLs and images are shared, and missing Chinese strings fall back to English. Both languages publish in a single content commit. Browser preference is remembered locally.
