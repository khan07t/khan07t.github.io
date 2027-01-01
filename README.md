# khan07t.github.io

My portfolio: https://khan07t.github.io

## Change something

Text on the home page is in `content/site.yaml`. Each project is one file in `content/projects/`. After a change:

```
pip install -r requirements.txt
python build.py
```

The light pictures under "What I can do for you" are drawn by `draw.py`. Run it before `build.py` if you change them.

To check it, run `python -m http.server` and open http://localhost:8000. Then commit and push.

## Add a project

1. Put a picture in `assets/`, for example `assets/churn.png`.
2. Create `content/projects/churn.md`:

```
---
order: 3
title: What the project does, in a few words
summary: Two sentences for the home page.
role: Personal project
when: January 2027
built_with: Python, SQL
outcome: What came out of it
code: https://github.com/khan07t/repo-name
image: assets/churn.png
image_alt: What the picture shows
---

## The problem

Text here. Every line that starts with ## shows up in the side menu.

![What the chart shows](../../assets/churn-chart.png)
```

3. Run `python build.py`, then commit and push.

## Statistics

`assets/count.js` sends anonymous counts to GoatCounter: pages, sources, clicks on the links and how far people read. It only runs on the live site. Put a label on a link to see where visits come from, for example `https://khan07t.github.io/?ref=linkedin`. What it collects is described in `templates/privacy.html`, so change both together.

The numbers are at https://khan07t.github.io/stats/. That page is not linked anywhere. It asks for a GoatCounter key with only "Read statistics" ticked, and keeps it in the browser, never in this repository.

There are two CVs: `Adnan_Khan_CV_Human.pdf` (designed, made in Canva) and `Adnan_Khan_CV.pdf` (plain, for application software). Replace the file to swap one. Inside them, the website link ends in `?ref=cv-human` or `?ref=cv-ai`. The font is Figtree, under the Open Font License. Icons come from Lucide, Simple Icons and Font Awesome Free.
