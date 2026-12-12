# Vilayat Aliev | Portfolio

Personal portfolio of **Vilayat Aliev** (@FaZe200), first-year Computer Science student at ADA University (School of IT and Engineering), Baku.

**Live site:** https://faze200.github.io
**Repository:** https://github.com/FaZe200/FaZe200.github.io

Built with plain HTML, CSS and JavaScript. No frameworks, no build step, no dependencies.

## Pages

| Page | What's on it |
| --- | --- |
| `index.html` | Hero with photo, intro and a typing terminal tagline, quick stats strip, "What I focus on" pillars, featured project previews with YouTube thumbnails, and a closing call-to-action |
| `about.html` | Story and mindset, animated skill bars, hobbies, travel wishlist, **Cyber & Engineering Quest Log** |
| `about.html` | Story and mindset, Combat Sambo & MMA spotlight with medal photo, animated skill bars, hobbies, travel wishlist, **Cyber & Engineering Quest Log** |
| `projects.html` | Three project cards with expandable technical details, tags, filters and YouTube demo links |
| `contact.html` | "Establish Connection": copy-and-open contact cards (email, Telegram, GitHub) and a validated message form |

## Folder structure

```
.
├── index.html
├── about.html
├── projects.html
├── contact.html
├── README.md
├── .nojekyll          # tells GitHub Pages to serve the files as-is
├── css/
│   └── style.css      # all styles; colors and sizes live in :root
├── js/
│   └── main.js        # nav, scroll reveal, glow, typed text, counters,
│                      # project cards, travel wishlist, quest log,
│                      # copy buttons, contact form
└── images/
    ├── favicon.svg      # browser tab icon (gradient "V")
    ├── my-photo.jpeg    # profile photo (falls back to my-photo.jpg, then initials)
    ├── my-photo.jpg
    ├── medal-photo.jpeg # silver medal photo on the About page (falls back to medal-photo.jpg, then a medal badge)
    └── medal-photo.jpg
```

Project card thumbnails are loaded from YouTube (`img.youtube.com/vi/<video-id>/hqdefault.jpg`), so they need an internet connection.

## Features

- Sticky navigation with a mobile hamburger menu and a scroll progress bar
- Scroll-reveal animations (`IntersectionObserver`), animated skill bars and count-up stats
- Cursor-following card glow and smooth hover transitions
- Quest Log: click quests for details, simulate completion, and watch XP, rank and badges update. Simulated progress is clearly labeled and can be reset.
- Connect page: one-click copy buttons and a form with instant validation. The site is static (no server), so submitting the form opens the visitor's email app with the message pre-filled instead of sending it directly.
- Respects `prefers-reduced-motion`

## Run locally

Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8000
```

Then visit http://localhost:8000.

## Deploy on GitHub Pages

1. Push this folder to the `FaZe200/FaZe200.github.io` repository (`main` branch).
2. In **Settings > Pages**, set the source to the `main` branch, root folder.
3. The site goes live at https://faze200.github.io.

## Editing

- Quest data (titles, XP, badges) is the `QUESTS` array in `js/main.js`.
- Skill bar levels are the `--level` values in `about.html`.
- The nav and footer are repeated on each page, so update all four files when you change them.
