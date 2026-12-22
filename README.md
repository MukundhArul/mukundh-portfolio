# Mukundh A P · Portfolio

My personal portfolio for AI and full-stack development. Meet Nyx, explore three projects, and browse my experience, hackathon highlights, and GitHub activity.

![Portfolio in light mode with Nyx, a voxel cat perched on a stack of books](desktop.png)

## Selected work

| Project | What I built |
| --- | --- |
| [Slot](https://github.com/MukundhArul/slot) | An offline desktop planner with time blocking, Markdown notes, and a focus timer |
| [Nyx](https://github.com/MukundhArul/Nyx) | A pixel cat that reacts to desktop activity and helps with focus sessions |
| [Tether CRM](https://tether-crm.vercel.app/) | A dashboard for customer records, conversations, and sales pipelines |

## Run locally

Use Node.js 22.12 or later and npm.

```sh
git clone https://github.com/MukundhArul/mukundh-portfolio.git
cd mukundh-portfolio
npm ci
npm run dev
```

Open the local URL printed by Vite. No GitHub token or environment file is required.

## Build and test

- `npm run build` generates the production site in `dist/`.
- `npm run preview` serves the build locally.
- `npm test` builds the site and runs Playwright checks using an installed copy of Microsoft Edge. The checks use port 4192 and save screenshots in `test-results/`.

## How it works

The site uses HTML, CSS, and JavaScript with Vite, Lucide icons, and locally hosted fonts. The floating dock tracks the current section. Visitors can switch themes, open project previews, and navigate the contribution calendar with arrow keys. Animations respect reduced-motion preferences.

- [index.html](index.html) contains the profile, education, experience, and contact links.
- [main.js](main.js) holds the project data and interactions. [style.css](style.css) defines the themes and responsive layouts.
- [heatmap.js](heatmap.js) renders the contribution calendar. [api/github.js](api/github.js) reads the public GitHub calendar and caches it for one hour.

For live activity, serve the project with Vite or a host that runs the included Node function at `/api/github`. A static deployment at the domain root uses the [bundled calendar snapshot](public/contributions.json) when the endpoint is unavailable.

[Mobile preview](mobile.png) · [Project cards](projects.png) · [LinkedIn](https://www.linkedin.com/in/mukundh-a-p/)
