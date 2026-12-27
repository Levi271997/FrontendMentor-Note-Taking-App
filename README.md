# Note-taking web app

My solution to the [Note-taking web app challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/note-taking-web-app-773r7bUfOG).

![The notes app on desktop, with the list of notes and one note open](./screenshot.png)

- Live site: https://levi271997.github.io/FrontendMentor-Note-Taking-App/
- Code: https://github.com/Levi271997/FrontendMentor-Note-Taking-App

## What you can do

- Create, read, edit and delete notes
- Archive notes and restore them
- Browse all notes, archived notes, or notes with one tag
- Search by title, tag and content
- Choose a light, dark or system colour theme
- Choose a sans-serif, serif or monospace font
- See a message if you save a note without a title
- Do everything with only the keyboard
- Use it on a phone, tablet or desktop

Notes and settings are saved in your own browser with `localStorage`. There is no account or server, so notes do not move between devices, and clearing your browser data removes them.

## Built with

- [Next.js](https://nextjs.org/) (App Router, static export)
- [React](https://react.dev/) and TypeScript
- [Tailwind CSS](https://tailwindcss.com/)

## How it works

- **The URL holds the current view.** The open note, tag and search are in the address, so the Back button, refresh and bookmarks work.
- **Unsaved text is kept.** You can open another note and come back without losing what you typed. The browser warns you before you close the page.
- **One set of colours.** Each colour is defined once with CSS `light-dark()`, so components need no separate dark styles.
- **The native `<dialog>`** keeps the keyboard inside the delete and archive messages, and closes on Escape.

| Folder | What is in it |
| --- | --- |
| `app/` | Page, layout, fonts and global styles |
| `components/` | The parts of the screen |
| `lib/` | Notes, saving, the URL and the sample data |

## Run it yourself

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

`npm run build` creates the finished site in `out/`. Every push to `main` is published to GitHub Pages by the workflow in `.github/workflows/deploy.yml`.

## Author

- GitHub: [@Levi271997](https://github.com/Levi271997)
