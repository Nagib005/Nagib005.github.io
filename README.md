# Personal academic website — Md. Nagib Mahfuz

A static site: plain HTML, CSS, and a small JS file. No build step and no dependencies.

```
portfolio/
├── index.html                  all page content (edit text here)
└── assets/
    ├── style.css               design tokens + layout (colors at the top)
    ├── main.js                 mobile menu, dark-mode toggle, term-GPA chart
    ├── CV_Md_Nagib_Mahfuz.pdf  linked from the header
    └── img/                    figures taken from the project reports
```

## Preview locally

```bash
cd portfolio
python -m http.server 8000      # then open http://localhost:8000
```

## Publish on GitHub Pages (free; address: https://nagib005.github.io)

1. On GitHub, create a **public** repository named exactly `Nagib005.github.io`.
2. Upload the *contents* of this `portfolio/` folder (`index.html` must be at the repository root):
   ```bash
   cd portfolio
   git init
   git add .
   git commit -m "Personal website"
   git branch -M main
   git remote add origin https://github.com/Nagib005/Nagib005.github.io.git
   git push -u origin main
   ```
3. Go to the repository's **Settings → Pages**, choose *Deploy from a branch*, then `main` / `(root)`.
   The site goes live within a minute or two.

## Common edits

- **News**: add or remove `<li>` items in the `News` block near the top of `index.html`.
- **New publication**: copy one `<li class="pub">` block in *Publications*. Once the journal paper is accepted,
  change its "Under preparation" badge to a `DOI` button (copy the one from [C1]).
- **New project**: copy one `<article class="card">` block, add an image to `assets/img/`.
- **Accent color**: change `--accent` in `assets/style.css` (both the light and dark sets).
- **Updated CV**: replace `assets/CV_Md_Nagib_Mahfuz.pdf`, keeping the same file name.
