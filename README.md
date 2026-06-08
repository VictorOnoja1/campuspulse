# CampusPulse 🎓⚡

> **The student events & campus life platform for Ibadan universities.**  
> Never miss a party, tech summit, fellowship, sports final, or departmental activity again.

---

## 🚀 Live Demo
Deploy your own → see [CI/CD Setup](#cicd-setup--vercel) below.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 📅 **Event Feed** | Browse all upcoming campus events with search & category filters |
| ❤️ **Interested / RSVP** | One-tap to mark interest; count updates instantly |
| 🔍 **Search** | Full-text search across title, organizer, venue, description |
| 🗂️ **Categories** | Filter by Parties, Tech, Fellowships, Sports, Seminars |
| 📋 **Event Details Modal** | Full event info with directions mockup |
| 🏗️ **Create Events** | Organizers can post events with image upload preview |
| 📊 **Organizer Dashboard** | Stats: active events, total reach, avg RSVPs |
| 🔐 **Auth** | Register as Student / Organizer / Photographer |
| 🌙 **Dark / Light Mode** | Toggle with persistent preference |
| 📱 **Responsive** | Full mobile support with hamburger menu |

---

## 🛠️ Tech Stack

- **HTML5** – semantic, SEO-optimised structure  
- **Vanilla CSS** – custom design system with glassmorphism, CSS variables, animations  
- **Vanilla JS (ES Modules)** – SPA router, state manager, component templates  
- **localStorage** – client-side persistence (no backend required for MVP)  
- **Font Awesome 6** – icons  
- **Google Fonts** – Inter + Outfit typefaces  

---

## 📂 Project Structure

```
campuspulse/
├── index.html              # App shell & SEO metadata
├── css/
│   └── style.css           # Full design system (900+ lines)
├── js/
│   ├── app.js              # SPA router, view rendering, event wiring
│   ├── state.js            # State manager (auth, events, localStorage)
│   ├── components.js       # HTML template generators
│   └── mockData.js         # Seed data (events + users)
├── assets/
│   └── campushub_hero.png  # Hero banner image
├── .github/
│   └── workflows/
│       └── deploy.yml      # CI/CD → Vercel
├── vercel.json             # Vercel static deployment config
├── package.json            # npm scripts (dev server)
└── .gitignore
```

---

## 🏃 Run Locally

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/campuspulse.git
cd campuspulse

# 2. Install dev dependencies
npm install

# 3. Start the local dev server
npm run dev
# → Open http://localhost:8080
```

> **First load:** The app auto-seeds `localStorage` with sample events and users.  
> **Reset data:** In the browser console run `localStorage.clear(); location.reload()`

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Organizer | `adeola@ui.edu.ng` | `password123` |
| Student | `tobi.alade@ui.edu.ng` | `password123` |
| Photographer | `photo@ui.edu.ng` | `password123` |

---

## 🚀 CI/CD Setup → Vercel

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "feat: initial CampusPulse MVP"
git remote add origin https://github.com/YOUR_USERNAME/campuspulse.git
git push -u origin main
```

### 2. Connect to Vercel
1. Go to [vercel.com](https://vercel.com) → **New Project** → import your GitHub repo.
2. Vercel auto-detects the static site — no build command needed.
3. Click **Deploy**. Your site goes live instantly at `https://campuspulse.vercel.app`.

### 3. Add GitHub Secrets (for CI auto-deploy)
In your repo → **Settings → Secrets → Actions**, add:

| Secret | Where to find it |
|--------|-----------------|
| `VERCEL_TOKEN` | Vercel → Account Settings → Tokens |
| `VERCEL_ORG_ID` | `.vercel/project.json` after first deploy |
| `VERCEL_PROJECT_ID` | `.vercel/project.json` after first deploy |

### 4. CI/CD Flow
```
Push to main
    ↓
GitHub Actions: Validate files (HTML structure, required files)
    ↓
Deploy to Vercel Production
    ↓
Live at your-project.vercel.app ✅
```

---

## 🗺️ Roadmap

- [ ] Backend API (Node.js + PostgreSQL) to replace localStorage
- [ ] Real image uploads (Cloudinary / Supabase Storage)
- [ ] Push notifications for upcoming events
- [ ] Photo galleries per event (Photographer role)
- [ ] Discussion threads under events
- [ ] University verification (`.edu.ng` email checks)
- [ ] Multi-campus support (LAUTECH, Bowen, Landmark, etc.)
- [ ] PWA (installable app for mobile)

---

## 📄 License
MIT — free to use, fork, and extend.

---

*Built with ❤️ for students across Ibadan.*
