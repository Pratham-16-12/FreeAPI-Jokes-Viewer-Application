# 😂 JokesHub — FreeAPI Jokes Viewer

> A beautiful, interactive jokes viewer built with vanilla HTML, CSS, and JavaScript.
> Submitted for **ChaiCode Web Dev Cohort 2026** — FreeAPI Jokes Viewer Application.

## ✨ Features

- 🔄 **Paginated browsing** — 10 jokes per page, 147+ pages of content (1,465 total jokes)
- 🔍 **Live search** — filter jokes in real-time by keyword
- 🛡️ **Category filter** — All / Safe / Explicit toggle chips
- 📋 **Joke detail modal** — expanded view with copy & share support
- 🔀 **Shuffle** — randomize the current joke list
- ⊞ **Grid / List view** — switch between layouts
- ⌨️ **Keyboard accessible** — ESC to close modal, Arrow keys to navigate jokes
- 💀 **Skeleton loading** — smooth shimmer loader while fetching
- 🎨 **Premium dark UI** — glassmorphism, gradient animations, micro-interactions
- 📱 **Fully responsive** — works on mobile, tablet, and desktop

## 🚀 Tech Stack

- **HTML5** — semantic markup, ARIA roles
- **Vanilla CSS** — custom properties, animations, glassmorphism
- **Vanilla JavaScript** — no frameworks, pure ES6+
- **FreeAPI.app** — [Random Jokes API](https://api.freeapi.app/api/v1/public/randomjokes)

## 🔗 API

```
GET https://api.freeapi.app/api/v1/public/randomjokes?page=1&limit=10
```

**Response shape:**
```json
{
  "data": {
    "page": 1,
    "limit": 10,
    "totalPages": 147,
    "totalItems": 1465,
    "data": [
      { "id": 1, "categories": [], "content": "..." }
    ]
  }
}
```

## 📂 Project Structure

```
FreeAPI Jokes Viewer Application/
├── index.html   # App shell + semantic markup
├── style.css    # All styles (dark theme, animations, responsive)
├── app.js       # State management, API calls, event handlers
└── README.md    # This file
```

## 🖥️ Running Locally

No build step needed — pure static files.

```bash
# Option 1: Open directly
# Just double-click index.html in your browser

# Option 2: VS Code Live Server
# Right-click index.html → Open with Live Server

# Option 3: http-server (Node.js)
npx http-server . -o
```

## 👤 Author

**Pratham Bhardwaj**
- Portfolio: [prathamdev.in](https://prathamdev.in)
- LinkedIn: [linkedin.com/in/pratham16](https://www.linkedin.com/in/pratham16)
- Email: Pratham@prathamdev.in

---

*Built with ❤️ as part of ChaiCode Web Dev Cohort 2026*
