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

## Develop locally
```bash
python3 -m http.server 8000
# open http://localhost:8000
```