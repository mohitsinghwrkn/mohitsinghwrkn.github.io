---
layout: default
---

<section class="intro">
  <h1>Hardware fixes, embedded systems, and practical engineering notes.</h1>
  <p>Documenting real-world troubleshooting, microcontroller builds, and things worth keeping searchable.</p>
</section>

<div class="section-label">Latest Notes</div>
<ul class="post-list">
  {% for post in site.posts %}
    <li>
      <a href="{{ post.url | relative_url }}">{{ post.title }}</a>
      <time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%b %Y" }}</time>
    </li>
  {% endfor %}
</ul>
