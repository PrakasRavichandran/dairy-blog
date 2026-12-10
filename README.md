# Dead man tells no tale

A personal diary by Prakash Ravichandran, from Tiruchirappalli district, Tamil Nadu.

The site uses Jekyll 4.3, Markdown, Liquid and Sass. The original entry dates and filenames are retained. The revised layout adds a system-aware appearance selector, calendar-based memories, editorial SVG artwork and activity shared from the engineering portfolio.

## Run locally

```sh
bundle install
bundle exec jekyll serve
```

## Deploy on Vercel

Use the existing Jekyll build command (`bundle exec jekyll build`) and output directory (`_site`). The root `vercel.json` keeps clean URLs enabled and proxies the four public portfolio activity resources. No new API credentials or database are required. The activity cards show unavailable states if the portfolio cannot be reached. Reading and latest photo use the portfolio's public About-page markup; if that markup changes, the corresponding selectors in `js/diary.js` may need updating.

## Edit

Entries live in `_posts/`. Preserve the date and filename to retain the original archive and permalink. Optional `memory_date` is a confirmed date of a remembered event, in YYYY-MM-DD format. If no anniversary matches today's date in India, the memory card displays a labelled archive entry instead.

Available `entry_style` values: essay, photo, letter, film, soundtrack. Theme settings, navigation and author details live in `_data/settings.yml`. Original artwork is in `images/editorial/`; the hourglass mark is `images/diary-mark.svg`.

Status is changed through the portfolio's existing authenticated `/presence` page. The diary only displays the publicly shared status. It does not track personal device activity.

The original Mria template credit and repository license are retained.
