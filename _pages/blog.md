---
layout: default
permalink: /blog/
title: blog
nav: true
nav_order: 1
pagination:
  enabled: true
  collection: posts
  permalink: /page/:num/
  per_page: 10
  sort_field: date
  sort_reverse: true
  trail:
    before: 1 # The number of links before the current page
    after: 3 # The number of links after the current page
---

<div class="blog-home">

{% if paginator.page == 1 or page.pagination.enabled != true %}

  <header class="blog-intro">
    <h1>{{ site.blog_name }}</h1>
    <p>{{ site.blog_description }}</p>
  </header>
  {% endif %}

{% if page.pagination.enabled %}
{% assign postlist = paginator.posts %}
{% else %}
{% assign postlist = site.posts %}
{% endif %}

{% for post in postlist %}
{% include blog_entry.liquid post=post %}
{% else %}

  <p class="blog-empty">No posts yet.</p>
  {% endfor %}

{% if page.pagination.enabled %}
{% include pagination.liquid %}
{% endif %}

</div>
