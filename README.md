# loldele

A League of Legends champion guessing game inspired by [LoLdle](https://loldle.net/). Guess champions from cropped skin splash arts and rotated grayscale ability icons.

## Game Modes

- **Skin** — A random crop of a champion splash art is shown. Each wrong guess expands the visible area. Guess correctly to reveal the full image.
- **Skill** — A champion ability icon is shown grayscale and rotated. Guess correctly to restore the original color and orientation, with a label showing the champion and spell key (e.g. `Samira (R)`).

## Tech Stack

- [React](https://react.dev) 19
- [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev)
- [Tailwind CSS](https://tailwindcss.com) v4
- [Riot Data Dragon](https://developer.riotgames.com/docs/lol#data-dragon) for champion data and images

## Getting Started

```sh
pnpm install
pnpm dev
```

## Scripts

| Command         | Description              |
|-----------------|--------------------------|
| `pnpm dev`      | Start dev server         |
| `pnpm build`    | Type-check and build     |
| `pnpm preview`  | Preview production build |
| `pnpm lint`     | Run ESLint               |

## Project Structure

```
src/
  App.tsx       — Game logic, sidebar + main content layout
  App.css       — Image container transitions
  index.css     — Tailwind import, LoL color theme, global styles
  main.tsx      — React entry point
```

## License

MIT
