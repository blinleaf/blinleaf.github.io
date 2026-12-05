---
layout: post
title: an example post
date: 2026-10-18 12:00:00+0800
description: a one-line summary shown in the blog list
tags: research notes
categories: research
giscus_comments: false
---

Files in `_drafts/` are never published. To publish a post, copy this file to
`_posts/YYYY-MM-DD-your-title.md` (e.g. `_posts/2026-10-18-hello-world.md`), edit it, then commit and push.

## Text and links

Regular **Markdown** works, including [links](https://blinleaf.github.io) and emoji :rocket:.

## Code

```python
print("hello, world")
```

## Math

Inline $$E = mc^2$$, or display:

$$
\mathcal{L}(\theta) = \mathbb{E}_{(x, y) \sim \mathcal{D}} \left[ -\log p_\theta(y \mid x) \right]
$$

## Images

Put the image in `assets/img/` and reference it like this:

{% include figure.liquid path="assets/img/photo.jpg" class="img-fluid rounded z-depth-1" zoomable=true %}
