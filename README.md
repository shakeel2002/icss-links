# ICSS Smart URL Shortener — GitHub Pages Edition

A lightweight, static, database-free short link generator and public redirect system for the **International Center for Strategic Studies (ICSS)**, built with pure HTML, CSS, and vanilla JavaScript and hosted on **GitHub Pages**.

---

## 1. Architecture & Verified GitHub Pages Limits

Before deployment, the architecture was verified against current GitHub Pages specifications:

- **Free Plan Visibility:** GitHub Pages on the Free plan requires a **public repository**. Only static redirect mappings (`redirects.json` and `<slug>/index.html`) are stored in the repository — never store private data, personal information, full article content, or credentials.
- **Resource Limits:**
  - Published site size: **1 GB hard limit** (recommended source repo <= 1 GB).
  - Bandwidth: **100 GB/month soft limit**.
  - Build timeout: **10 minutes**.
- **Arabic / Unicode Paths & `.nojekyll`:**
  - GitHub Pages runs Jekyll by default unless `.nojekyll` is present. This project includes `.nojekyll` and uses `actions/upload-pages-artifact@v3` + `actions/deploy-pages@v4` with `LANG=C.UTF-8` so Arabic directories (such as `سياسة-الخليج/index.html`) deploy cleanly without Jekyll interference.
- **No Server-Side 301 Redirects:**
  - GitHub Pages serves static `200 OK` HTML files (`<meta http-equiv="refresh" content="0; url=...">` + `window.location.replace(...)` + visible fallback link).

---

## 2. Project Structure

```text
icss-smart-links/
├── index.html                  # Public ICSS Smart Links directory
├── generator.html              # Bilingual Smart URL Generator & Redirect Builder
├── assets/
│   ├── style.css               # ICSS Navy / White / Gold theme (Light/Dark, LTR/RTL)
│   └── script.js               # Local keyword extraction, conflict checks, ZIP exporter
├── gulf-policy/
│   └── index.html              # Example English static redirect
├── سياسة-الخليج/
│   └── index.html              # Example Arabic static redirect
├── redirects.json              # Static redirect registry (conflict detection + portal list)
├── .nojekyll                   # Disables Jekyll processing for raw UTF-8 paths
├── .github/
│   └── workflows/
│       └── deploy.yml          # Automated GitHub Pages deployment workflow
└── README.md                   # Documentation & deployment guide
```

---

## 3. Step-by-Step GitHub Deployment

1. **Create a Public GitHub Repository**
   - Sign in to GitHub and create a new **public** repository (for example, `icss-links`).
2. **Upload or Push Project Files**
   ```bash
   git init
   git branch -M main
   git config core.quotePath false
   git add .
   git commit -m "Initial ICSS Smart URL Shortener"
   git remote add origin https://github.com/<username>/icss-links.git
   git push -u origin main
   ```
   > **Tip for Windows:** Setting `git config core.quotePath false` improves readability of Arabic directory names in `git status`.
3. **Enable GitHub Pages via GitHub Actions**
   - In your repository on GitHub, open **Settings → Pages**.
   - Under **Build and deployment → Source**, select **GitHub Actions**.
   - Open the **Actions** tab and confirm **Deploy ICSS Smart Links to GitHub Pages** succeeds.
4. **Access Your Public URLs**
   - Portal: `https://<username>.github.io/icss-links/`
   - Generator: `https://<username>.github.io/icss-links/generator.html`
   - Example short link: `https://<username>.github.io/icss-links/gulf-policy/`

> **Security Note:** Never store GitHub Personal Access Tokens, secrets, or credentials in `assets/script.js` or any repository file. New redirects are published only through authenticated Git pushes or authenticated GitHub web uploads.

---

## 4. Publishing New Short Links (Daily Workflow)

1. Open `generator.html` (either locally or on your deployed GitHub Pages site).
2. Paste the `https://icss.ae/...` English and/or Arabic article URLs (and optional titles).
3. Click **Generate Short Links**, choose or customize the 2-word / 3-word short name, and confirm there are no conflicts with `redirects.json` or reserved system paths.
   - If working offline (`file://`), click **Load local redirects.json** first so conflict checks cover your latest live links.
4. Click **Generate Redirect Files**, review the generated `<slug>/index.html` and `redirects.json`, and click **Export Redirect Files (.zip)**.
5. Extract the ZIP into the repository root (preserving folder paths and `redirects.json`), then commit & push:
   ```bash
   git add .
   git commit -m "Add short link: gulf-policy"
   git push origin main
   ```
6. After GitHub Actions completes deployment, click **Test Live Link** in `generator.html` to verify the public link reaches `Verified` status.

---

## 5. Custom Domain Setup (`https://go.icss.ae/`)

Do not modify existing `icss.ae` DNS records until you are ready to point `go.icss.ae` to GitHub Pages:

1. **Verify Domain Ownership in GitHub (Recommended Security Step)**
   - Go to your GitHub Account or Organization **Settings → Pages → Add a domain**.
   - Enter `go.icss.ae` (or `icss.ae`) and add the DNS `TXT` verification record (`_github-pages-challenge-...`) at your DNS provider, then click **Verify**. Keep this `TXT` record active.
2. **Configure DNS CNAME Record**
   - At your DNS provider for `icss.ae`, create a `CNAME` record:
     - **Type:** `CNAME`
     - **Host / Name:** `go`
     - **Target / Value:** `<username>.github.io` (or `<org>.github.io`)
3. **Bind Custom Domain in Repository Settings**
   - Open your repository **Settings → Pages → Custom domain**.
   - Enter `go.icss.ae` and click **Save**.
   - Note: GitHub Pages creates/manages a `CNAME` file or custom domain binding; wait for DNS check to pass.
4. **Enable HTTPS**
   - Once certificate provisioning completes, check **Enforce HTTPS**.
   - Your links are now live at `https://go.icss.ae/<short-name>/`.

---

## 6. Social Media Compatibility & Platform Limitations

Generated redirect pages include `<meta property="og:...">` and `<meta name="twitter:...">` tags using the article title and optional description. However, because GitHub Pages serves static HTML redirects (`200 OK` + `<meta http-equiv="refresh">`) rather than HTTP `301`/`302` server redirects:

- **Facebook, WhatsApp, LinkedIn, and X / Twitter:** Link-preview crawlers generally **do not execute JavaScript** and many **do not follow `<meta http-equiv="refresh">`**. Preview cards will display the Open Graph title/description embedded in `<slug>/index.html` rather than scraping the destination `icss.ae` article image unless you add `og:image` manually or host server-side 301 redirects.
- **Instagram Bio / Story & Email:** Clicking the link opens the user's browser, which immediately executes the HTML/JS redirect to `icss.ae`.
- **Cache Refresh Tools:** After updating a published link's metadata, use the Facebook Sharing Debugger or LinkedIn Post Inspector to clear cached previews.

---

## 7. Security Guarantees

- Only `https://icss.ae` (and `*.icss.ae`) destination URLs are accepted.
- Strict XSS/HTML attribute/JS string escaping on all generated redirect pages.
- Reserved path protection (`assets`, `.github`, `index.html`, `generator.html`, `redirects.json`, etc.) and duplicate/overwrite confirmation checks.
- Zero `localStorage`, `sessionStorage`, cookies, visitor tracking, or analytics.
