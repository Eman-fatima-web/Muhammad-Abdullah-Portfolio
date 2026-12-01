# Muhammad Abdullah · Portfolio

A premium, fully animated personal portfolio for **Muhammad Abdullah**, Software Engineer & Web Developer (Islamabad, Pakistan).
Static site (HTML, CSS, vanilla JavaScript) with a built-in 4D "tesseract" scene, 3D interactions, light and dark themes, project case-study popups, and a working contact form. **No build step**; the only dependency is `nodemailer`, used by the contact-form backend.

---

## Table of contents
1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Folder structure](#folder-structure)
4. [Run locally](#run-locally)
5. [Deploy to Netlify (step by step)](#deploy-to-netlify-step-by-step)
6. [Contact form setup (important)](#contact-form-setup-important)
7. [How to edit your content](#how-to-edit-your-content)
8. [Theme system and colour palette](#theme-system-and-colour-palette)
9. [Animation and 3D system](#animation-and-3d-system)
10. [Performance, SEO and accessibility](#performance-seo-and-accessibility)
11. [Testing checklist](#testing-checklist)
12. [Troubleshooting](#troubleshooting)
13. [Notes about project images](#notes-about-project-images)

---

## Features
- **Two complete themes**: dark (default, deep brown/black) and light (warm cream). Preference is saved between visits.
- **Theme-switch animation**: a circular reveal that grows from the toggle button (View Transitions API, with a plain fallback), plus a burst in the 4D scene and a 3D flip between the two hero portraits.
- **Different hero portrait per theme**: dark theme shows the cinematic side-pose, light theme shows the front-facing pose. Both are transparent cut-outs, so there is no background box or shadow, and the head sits in front of the name.
- **Theme-aware CV download**: the *Download CV* button serves the **Dark CV** in the dark theme and the **Light CV** in the light theme.
- **3D / 4D motion**: rotating tesseract (4D hypercube) projected to 3D and 2D, mouse-parallax depth layers, 3D scroll reveals, card tilt with glare, magnetic buttons and a custom cursor.
- **Project case studies**: click any project image to open a structured popup (overview, what is inside, design approach, UX, snapshot). Click a video to watch it with a timestamped walkthrough that seeks the video when clicked. Previous/next arrows (and ← → keys) move between projects.
- **Working contact form** with a Node.js backend that emails `chabdullahc080@gmail.com`, readable in both light and dark themes.
- Responsive layout (mobile, tablet, laptop, desktop), skip-friendly semantic HTML, reduced-motion support.

## Tech stack
| Area | Technology |
|---|---|
| Markup / styling | HTML5, CSS3 (custom properties, grid, `color-mix`, View Transitions) |
| Behaviour | Vanilla JavaScript (ES5-compatible IIFE modules) |
| 4D scene | Canvas 2D tesseract (custom math, no library) |
| Fonts | Bebas Neue and Inter (Google Fonts) |
| Contact form | Node.js backend (Netlify Function / `server.js`) + Nodemailer (Gmail SMTP) |
| Hosting | Netlify (free tier) |

## Folder structure
```
abdullah-portfolio/
├── index.html              # Single-page site (all sections)
├── 404.html                # Themed "page not found" page
├── netlify.toml            # Netlify settings (publish dir, security + cache headers)
├── robots.txt
├── package.json            # nodemailer dependency + `npm run dev` script
├── server.js               # Local/any-Node-host server (static files + /api/contact)
├── .env.example            # Copy to .env (Gmail address + app password)
├── netlify/functions/
│   └── contact.js          # Contact-form backend (validation, anti-spam, email)
├── README.md
├── css/
│   ├── style.css           # Base design system, layout, sections, both themes
│   ├── effects.css         # 3D effects, hero portraits, theme-switch animation
│   └── modal.css           # Project popup + video cards
├── js/
│   ├── main.js             # Theme + CV link, nav, scroll reveal, filters, contact form
│   ├── scene.js            # 4D tesseract renderer
│   ├── interactions.js     # Tilt, magnetic buttons, mouse parallax, cursor
│   ├── projects.js         # Project popup logic
│   └── projects-data.js    # ALL project case-study text (edit this file)
└── assets/
    ├── docs/               # Muhammad_Abdullah_CV_Dark.pdf, Muhammad_Abdullah_CV_Light.pdf
    ├── images/             # hero-dark.webp, hero-light.webp, og-image.jpg
    ├── work/               # Project screenshots (.webp)
    └── video/              # Project demo videos (.mp4) + poster frames (.jpg)
```

## Run locally
You need Node.js only for the tiny local server (or use any static server).
```bash
cd abdullah-portfolio
npx serve .          # then open the URL it prints, e.g. http://localhost:3000
```
Do not open `index.html` by double-clicking. Use `npm run dev` (see the contact form section) so the form backend works too.

## Deploy to Netlify (step by step)

### Option A: Drag and drop (fastest, 2 minutes)
1. Create a free account at <https://app.netlify.com/signup>.
2. Unzip the project so you have the `abdullah-portfolio` folder.
3. In Netlify open **Sites**, scroll to **"Deploy manually"** (drag and drop area) and **drag the whole `abdullah-portfolio` folder** into it.
4. Wait a few seconds. Netlify gives you a URL like `https://random-name.netlify.app`.
5. Rename it: **Site configuration → Change site name**, for example `muhammad-abdullah`, which becomes `https://muhammad-abdullah.netlify.app`.
6. Do the one-time [contact form activation](#contact-form-setup-important).

### Option B: GitHub + Netlify (recommended: auto-updates)
1. Create a GitHub repository (for example `portfolio`) and upload all files, or:
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio"
   git branch -M main
   git remote add origin https://github.com/ChaudharyAbdullah123/portfolio.git
   git push -u origin main
   ```
2. In Netlify choose **Add new site → Import an existing project → GitHub** and select the repository.
3. Build settings: **Build command**: leave empty. **Publish directory**: `.` (already set in `netlify.toml`). Click **Deploy**.
4. Every time you push to GitHub, Netlify redeploys automatically.

### Custom domain (optional, paid domain)
**Domain management → Add a domain** and follow Netlify's DNS instructions. HTTPS is issued automatically and free.

### Updating the live site later
- GitHub method: edit files, then `git add . && git commit -m "Update" && git push`.
- Drag and drop method: **Deploys → drag the updated folder** onto the deploy area.

### After deploying: update the share image
In `index.html`, change the `og:image` meta to the absolute URL, for example `https://muhammad-abdullah.netlify.app/assets/images/og-image.jpg`, so LinkedIn and WhatsApp previews show your image.

## Contact form setup (important)
The form posts JSON to **your own Node.js backend** at `/api/contact`. The backend (`netlify/functions/contact.js`) validates the data, blocks bots (hidden honeypot field + rate limit) and sends an email to **chabdullahc080@gmail.com** using Gmail SMTP (Nodemailer). Replying to that email replies straight to the visitor.

**One-time setup (5 minutes):**
1. In your Google Account turn on **2-Step Verification**, then create an **App password** (Security → 2-Step Verification → App passwords). Copy the 16 characters.
2. **On Netlify:** Site configuration → Environment variables → add
   - `GMAIL_USER` = `chabdullahc080@gmail.com`
   - `GMAIL_APP_PASSWORD` = the 16-character app password
   - `CONTACT_TO` = *(optional)* where mail should arrive; defaults to `GMAIL_USER`
3. Deploy (Netlify installs `nodemailer` automatically from `package.json` and publishes the function). Redeploy once after adding the variables.

**Test locally (no Netlify account needed):**
```bash
npm install
cp .env.example .env     # then edit .env with the values above
npm run dev              # http://localhost:3000
```
`npm run dev` runs `server.js`, which serves the site and the same `/api/contact` backend. (`npx serve .` alone cannot send mail because it has no backend.)

The same `server.js` also runs on any Node host (Render, Railway, a VPS): set the same environment variables and run `node server.js`.

If sending ever fails, the page shows a fallback link that opens the visitor's email app addressed to you. Never commit your real `.env` (it is in `.gitignore`).

## How to edit your content
| What | Where |
|---|---|
| Name, tagline, About, Services, Experience, Education, Skills | `index.html` |
| Project popups (all text for the 12 images and 3 videos) | `js/projects-data.js` |
| Project screenshots / videos | `assets/work/`, `assets/video/` |
| Contact details, social links | `index.html` (Contact + footer) and `js/main.js` (form email) |
| CV files | `assets/docs/` (keep the same file names) |
| Hero portraits | `assets/images/hero-dark.webp`, `hero-light.webp` (transparent background, about 830×1000) |

**Add technologies, live demo or GitHub link to a project popup:** in `js/projects-data.js` add keys to that project, for example:
```js
"coffee-app": { /* existing fields */ "stack": ["Figma"], "live": "https://example.com", "repo": "https://github.com/you/repo" }
```
They appear in the popup automatically.

**Add a new gallery item:** copy an existing `<button class="shot" data-id="...">` in `index.html`, add an entry with the same `id` in `js/projects-data.js`, and put the image in `assets/work/`.

**Point the 3 CV projects to real repositories:** in `index.html` each project's `↗` arrow currently links to your GitHub profile. Replace it with the repository URL.

## Theme system and colour palette
Colours are CSS variables at the top of `css/style.css`, so changing one value updates the whole site.

| Token | Dark theme | Light theme |
|---|---|---|
| Background `--bg` | `#0D0805` | `#FAF6F1` |
| Surface `--bg2` | `#1A110B` | `#F1E8DE` |
| Text `--text` | `#FFFFFF` | `#1E140C` |
| Muted text `--muted` | `#B8A794` | `#6E5B4B` |
| Accent (light brown) `--acc` | `#C8A27A` | `#8B5E3C` |
| Accent soft `--acc2` | `#E3C9A8` | `#C8A27A` |

The default theme is dark. To default to the light theme, change `data-theme="dark"` to `"light"` on the `<html>` tag in `index.html`.

## Animation and 3D system
- `js/scene.js`: builds a **tesseract** (16 vertices, 32 edges), rotates it through six 4D planes, projects 4D→3D→2D every frame, reacts to the mouse and scroll, and pauses when off-screen.
- `js/interactions.js`: card tilt with glare, magnetic buttons, mouse parallax variables (`--mx`, `--my`), custom cursor. Disabled on touch devices.
- `css/effects.css`: 3D scroll reveal, hero portrait system, circular theme-switch reveal.
- Everything respects `prefers-reduced-motion`: animations stop and content is shown immediately.

## Performance, SEO and accessibility
- No framework, no build step, no third-party scripts (only Google Fonts).
- Images are WebP; videos are compressed and loaded only when opened (`preload="metadata"`); gallery images are lazy loaded.
- `netlify.toml` adds security headers and caching.
- Semantic landmarks (`header`, `main`, `section`, `footer`), alt text, labelled buttons, focus outlines, `aria-live` form status, keyboard-operable popup (Esc closes, ← → navigate).
- Meta description and Open Graph tags are set.

## Testing checklist
Before sharing the link, confirm on the live URL:
- [ ] Theme toggle switches, hero portrait changes, and the choice persists after refresh.
- [ ] *Download CV* gives the **Dark** PDF in dark theme and the **Light** PDF in light theme.
- [ ] Every menu and footer link scrolls to its section.
- [ ] Clicking a project image opens the popup; a video plays and the timeline buttons seek it.
- [ ] Contact form shows validation errors, then success, and the email arrives (after activation).
- [ ] The site looks correct on a phone, a tablet and a laptop.

## Troubleshooting
| Problem | Fix |
|---|---|
| "The mail service is not configured yet" | `GMAIL_USER` / `GMAIL_APP_PASSWORD` are missing. Add them (Netlify env vars or `.env`) and redeploy / restart. |
| "Could not send the message right now" | Wrong app password, or 2-Step Verification is off. Create a fresh Google App password. Check the Netlify function log. |
| Form says service not available | You opened the site with `npx serve` or `file://`. Use `npm run dev` or the Netlify URL. |
| Cursor looks wrong / double cursor | Hard refresh (Ctrl+Shift+R) so the new CSS/JS loads. |
| Old version still showing | Hard refresh (Ctrl+Shift+R) or clear cache; CSS/JS cache for one hour. |
| 3D scene not moving | Your system has "reduce motion" turned on; this is intentional. |
| Theme circle animation missing | Older browsers use a simple instant switch instead; everything else works. |

## Notes about project images
The 12 gallery images and 3 videos are presented as UI/website design showcases. A few screenshots show third-party template previews (for example, a visible `colorlib.com` or `bootstrapmart.com` address). Only publish work you own or have permission to show, and replace any template previews with screenshots of your own projects before sharing the site with employers.

---
© Muhammad Abdullah. Contact: chabdullahc080@gmail.com · +92 309 5952172 · [LinkedIn](https://www.linkedin.com/in/ch-abdullah-a77172252/) · [GitHub](https://github.com/ChaudharyAbdullah123)
