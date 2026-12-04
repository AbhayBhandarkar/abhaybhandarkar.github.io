# abhaybhandarkar.github.io

My personal website — multimodal AI, computer vision and generative modeling.

Live: https://abhaybhandarkar.github.io/

## Stack
Static single page, no build step. GitHub Pages friendly.

- `js/data.js` — **all content** (bio, news, papers, experience, misc). Edit only this to update the site.
- `js/main.js` — renders the content (typing name, news pager, paper tabs).
- `index.html` — page shell.
- `css/style.css` — styles.
- `images/`, `pdf/` — assets. Paper thumbnails go in `images/papers/` and are set via `thumb` in `data.js`.

## Blog
Posts are written in [Quarto](https://quarto.org) and rendered in place, so the HTML is committed and Pages serves it directly.

- `blog.html` lists posts from the `BLOG` array in `js/data.js`.
- Each post lives in `blog/<slug>/index.qmd` (shared theme, header and footer in `blog/`).
- New post: create `blog/<slug>/index.qmd`, run `quarto render blog`, commit `index.html` + `index_files/`, then add an entry to `BLOG`.
- The LEGO post's interactive data comes from `blog/lego/_scripts/make_assets.py` (SAM ViT-H, EasyOCR, CLIP).

## Develop locally
```bash
python3 -m http.server 8000
# open http://localhost:8000
```