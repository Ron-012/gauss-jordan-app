# LinearSolve (frontend)

A responsive login screen for the upcoming LinearSolve app. Built with React + Vite + plain CSS. This is **frontend only**: the Login and Google buttons are UI placeholders and there is no backend, database, or authentication yet.

The original Gauss-Jordan solver spec is preserved in `README-gauss-jordan-legacy.md`. Its files in `www/` and `tests/` are untouched.

## Run locally

You need [Node.js](https://nodejs.org/) (LTS) with npm.

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

Other commands:

```bash
npm run build    # production files in dist/
npm run preview  # preview the production build
```

**Using VS Code Live Server instead:** run `npm run build`, then start Live Server with `dist/` as the served folder. Do not point Live Server at `src/` — JSX needs Vite's dev server.

## Folder structure

```
./
├── index.html                  HTML shell; mounts React into #root
├── vite.config.js              Vite + React plugin
├── package.json                scripts and dependencies
├── public/
│   └── favicon.svg             browser tab icon
└── src/
    ├── main.jsx                React entry point; imports global CSS
    ├── App.jsx                 page layout: branding column + login column
    ├── styles/
    │   ├── base.css            design tokens, reset, shared rules
    │   └── login-page.css      login screen layout, components, media queries
    └── components/
        ├── brand/
        │   ├── BrandPanel.jsx       # left column: heading, tagline, description
        │   ├── LogoMark.jsx         # reusable [x y] logo + check badge
        │   ├── FeatureHighlights.jsx# the three feature pills
        │   └── EquationSketch.jsx   # decorative paper + camera drawing
        ├── login/
        │   ├── LoginCard.jsx        # white card, title, subtitle, sign-up link
        │   ├── LoginForm.jsx        # inputs, Login button, Google button
        │   └── PasswordField.jsx    # password input with show/hide toggle
        └── ui/
            ├── Divider.jsx          # "or" separator
            └── GoogleIcon.jsx       # four-color Google G (inline SVG)
```

## Notes for future work

- `LogoMark` is shared by both columns — change it once to update the logo everywhere.
- `base.css` holds colors and radii as CSS variables; `login-page.css` uses them.
- Breakpoints are 1180px (small desktop), 960px (stack columns), 600px (mobile), and 380px (small phones).
- To make the buttons functional later, add an auth handler in `LoginForm.jsx` and a sign-up route/replacement for the `#signup` placeholder link.
- The solver, calculator, and camera scanning are intentionally not implemented here.
- The old `npm test` command still points at the legacy `tests/solver.test.js` stub.
