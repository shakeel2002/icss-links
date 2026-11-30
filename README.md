# Smart Short Link Generator — GitHub Pages Edition

A lightweight, static, database-free short link generator and public redirect system built with pure HTML, CSS, and vanilla JavaScript and hosted on **GitHub Pages**.

---

## 1. Architecture & Verified GitHub Pages Limits

- **Public Repository Requirement (Free Plan):** GitHub Pages on the Free plan requires a **public repository**. Only static redirect mappings (`redirects.json` and `<slug>/index.html`) are stored in the repository — never store private data, personal information, full article content, or credentials.
- **Resource Limits:**
  - Published site size: **1 GB hard limit** (recommended source repo <= 1 GB).
  - Bandwidth: **100 GB/month soft limit**.
  - Build timeout: **10 minutes**.
- **Arabic / Unicode Paths & `.nojekyll`:**
  - `.nojekyll` disables Jekyll processing and deploys via `actions/upload-pages-artifact@v3` + `actions/deploy-pages@v4` with `LANG=C.UTF-8` so Arabic directories (such as `سياسة-الخليج/index.html`) deploy cleanly.
- **Static HTML Redirects:**
  - GitHub Pages serves static `200 OK` HTML files (`<meta http-equiv="refresh" content="0; url=...">` + `window.location.replace(...)` + visible fallback link).

---

## 2. Project Structure

```text
short-links/
├── index.html                  # Public Short Links directory
├── generator.html              # Bilingual Smart Short Link Generator & Redirect Builder
├── assets/
│   ├── style.css               # Responsive Light/Dark, LTR/RTL styles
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
   - Sign in to GitHub and create a new **public** repository (for example, `short-links`).
2. **Push Project Files**
   ```bash
   git init
   git branch -M main
   git config core.quotePath false
   git add .
   git commit -m "Initial Smart Short Link setup"
   git remote add origin https://github.com/<username>/<repo>.git
   git push -u origin main
   ```
3. **Enable GitHub Pages via GitHub Actions**
   - Open **Settings → Pages** and select **Source: GitHub Actions**.
   - Confirm **Deploy Short Links to GitHub Pages** succeeds in the **Actions** tab.
4. **Access Your Public URLs**
   - Portal: `https://<username>.github.io/<repo>/`
   - Generator: `https://<username>.github.io/<repo>/generator.html`
   - Example short link: `https://<username>.github.io/<repo>/gulf-policy/`

> **Security Note:** Never store GitHub Personal Access Tokens, secrets, or credentials in `assets/script.js` or any repository file.

---

## 4. Publishing New Short Links (Daily Workflow)

1. Open `generator.html` (locally or on your deployed GitHub Pages site).
2. Paste any `https://` English and/or Arabic article URLs (and optional titles).
3. Click **Generate Short Links**, choose or customize the 2-word / 3-word short name, and confirm there are no conflicts with `redirects.json` or reserved system paths.
   - If working offline (`file://`), click **Load local redirects.json** first so conflict checks cover your latest live links.
4. Click **Generate Redirect Files**, review the generated `<slug>/index.html` and `redirects.json`, and click **Export Redirect Files (.zip)**.
5. Extract the ZIP into the repository root, then commit and push to `main`.
6. Once GitHub Actions completes deployment, click **Test Live Link** in `generator.html` to verify the public link reaches **Verified** status.

---

## 5. Custom Domain Setup

1. **Verify Domain Ownership in GitHub:** In GitHub Account/Organization **Settings → Pages → Add a domain**, add the DNS `TXT` verification record (`_github-pages-challenge-...`) at your DNS provider and click **Verify**.
2. **Configure DNS CNAME Record:** Point your subdomain (e.g., `go.example.com`) via `CNAME` to `<username>.github.io`.
3. **Bind Custom Domain & Enforce HTTPS:** Enter your custom domain in Repository **Settings → Pages → Custom domain**, click **Save**, and enable **Enforce HTTPS**.

---

## 6. Social Media Compatibility & Platform Limitations

Generated redirect pages include `<meta property="og:...">` and `<meta name="twitter:...">` tags using the article title and optional description. However, because GitHub Pages serves static HTML redirects (`200 OK` + `<meta http-equiv="refresh">`) rather than HTTP `301`/`302` server redirects:

- **Facebook, WhatsApp, LinkedIn, and X / Twitter:** Link-preview crawlers generally **do not execute JavaScript** and many **do not follow `<meta http-equiv="refresh">`**. Preview cards will display the Open Graph title/description embedded in `<slug>/index.html` rather than scraping the destination article image unless you add `og:image` manually or host server-side 301 redirects.
- **Instagram Bio / Story & Email:** Clicking the link opens the user's browser, which immediately executes the HTML/JS redirect to the destination URL.
- **Cache Refresh Tools:** After updating a published link's metadata, use the Facebook Sharing Debugger or LinkedIn Post Inspector to clear cached previews.

---

## 7. Security Guarantees

- Only `https://` destination URLs with valid domain names are accepted (`http://`, `javascript:`, `data:`, `file:`, and single-label local hostnames are rejected).
- Strict XSS/HTML attribute/JS string escaping on all generated redirect pages.
- Reserved path protection (`assets`, `.github`, `index.html`, `generator.html`, `redirects.json`, etc.) and duplicate/overwrite confirmation checks.
- Zero `localStorage`, `sessionStorage`, cookies, visitor tracking, or analytics.
