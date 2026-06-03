<div align="center">

<img src="public/icons/icon128.png" alt="Nudge Logo" width="80" height="80" />

# Nudge

### A beautiful, minimal Kanban task manager — right in your new tab.

[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-4285F4?style=flat-square&logo=googlechrome&logoColor=white)](https://github.com)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-22C55E?style=flat-square)](LICENSE)

**Every time you open a new tab, your tasks are right there.**  
No app switching. No forgetting. Just flow.

[✨ Features](#-features) · [🚀 Install](#-install-from-source) · [🛠️ Build](#️-build-from-source) · [🤝 Contributing](#-contributing)

</div>

---

## ✨ Features

<table>
<tr>
<td width="50%">

**📋 Multiple Boards**
Create separate boards for Work, Personal, Side Projects — whatever you need. Switch instantly from the sidebar.

**🗂️ Kanban Columns**
Drag and drop cards between To Do, In Progress, and Done. Add your own custom columns with custom colors.

**🎯 Rich Cards**
Add due dates, priority levels, labels, checklists, and notes to every card.

</td>
<td width="50%">

**🌙 Dark & Light Mode**
Toggle between a sleek dark mode and a clean light theme — your preference is saved.

**🔍 Instant Search**
Find any card across all boards instantly with the built-in search.

**⌨️ Keyboard Shortcuts**
`Ctrl+K` command palette, `N` for new card — built for keyboard lovers.

</td>
</tr>
</table>

**And more:** Label filtering · Reminders & notifications · Drag to reorder · Archived cards · Onboarding tour · Fully offline (no accounts, no servers)

---

## 🖼️ Preview

> *Open a new tab and your Kanban board is ready — zero friction.*

| Light Mode | Dark Mode |
|---|---|
| *(screenshot)* | *(screenshot)* |

---

## 🚀 Install from Source

> Chrome Web Store submission coming soon! Until then, load it manually in under 2 minutes.

### Prerequisites

- [Node.js](https://nodejs.org) v18 or higher
- [Git](https://git-scm.com)
- Google Chrome (or any Chromium browser)

### Steps

**1. Clone the repo**

```bash
git clone https://github.com/YOUR_USERNAME/nudge.git
cd nudge
```

**2. Install dependencies**

```bash
npm install
```

**3. Build the extension**

```bash
npm run build
```

**4. Load into Chrome**

1. Open Chrome and go to `chrome://extensions`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **"Load unpacked"**
4. Select the **`dist`** folder inside the project
5. Open a **new tab** — Nudge is ready! 🎉

---

## 🛠️ Build from Source

```bash
# Install dependencies
npm install

# Development build with watch mode
npm run dev

# Production build
npm run build
```

The built extension will be in the `dist/` folder.

### Tech Stack

| Technology | Purpose |
|---|---|
| [React 18](https://react.dev) | UI framework |
| [TypeScript 5](https://typescriptlang.org) | Type safety |
| [Tailwind CSS 3](https://tailwindcss.com) | Styling |
| [Framer Motion](https://www.framer.com/motion/) | Animations |
| [Zustand](https://zustand-demo.pmnd.rs/) | State management |
| [dnd kit](https://dndkit.com/) | Drag and drop |
| [Phosphor Icons](https://phosphoricons.com/) | Icon library |
| [Vite](https://vitejs.dev) | Bundler |
| [vite-plugin-web-extension](https://vite-plugin-web-extension.aklinker1.io/) | Extension build |

---

## 📁 Project Structure

```
nudge/
├── src/
│   ├── newtab/          # Full-page new tab app (main UI)
│   ├── sidepanel/       # Side panel UI
│   ├── background/      # Service worker
│   ├── components/      # Reusable UI components
│   │   ├── Board/       # Board & column management
│   │   ├── Card/        # Card display & editing
│   │   ├── Labels/      # Label system
│   │   ├── Search/      # Search functionality
│   │   └── Settings/    # Settings panel
│   ├── store/           # Zustand stores (boardStore, cardStore, etc.)
│   ├── hooks/           # Custom React hooks
│   ├── storage/         # Chrome storage abstraction
│   └── types/           # TypeScript type definitions
├── public/
│   └── icons/           # Extension icons
├── dist/                # Built extension (git-ignored)
└── manifest.json        # Chrome extension manifest v3
```

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + K` | Open command palette |
| `Ctrl + F` | Focus search |
| `N` | Create new card |
| `Escape` | Close any open panel/modal |

---

## 🤝 Contributing

Contributions are very welcome! Here's how:

1. **Fork** the repo
2. Create a feature branch: `git checkout -b feature/my-cool-feature`
3. Commit your changes: `git commit -m "Add my cool feature"`
4. Push to the branch: `git push origin feature/my-cool-feature`
5. Open a **Pull Request**

### Ideas for contributions

- [ ] Firefox support
- [ ] Card attachments / file links
- [ ] Board sharing / export to JSON
- [ ] More themes
- [ ] Recurring tasks

---

## 📄 License

MIT License © 2024 — free to use, modify, and distribute.

See [LICENSE](LICENSE) for full text.

---

<div align="center">

Made with ❤️ and too much coffee.

**[⬆ Back to top](#nudge)**

</div>
