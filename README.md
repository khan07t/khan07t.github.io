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

There are two CVs: `Adnan_Khan_CV_Human.pdf` (designed, made in Canva) and `Adnan_Khan_CV.pdf` (plain, for application software). Replace the file to swap one. The font is Figtree, under the Open Font License. Icons come from Lucide, Simple Icons and Font Awesome Free.
