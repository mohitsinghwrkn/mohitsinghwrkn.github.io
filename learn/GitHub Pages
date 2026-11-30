---
layout: default
title: "The Complete Guide to Static Publishing: GitHub Pages, Jekyll Architecture & Global Theme Bundles"
description: "Technical architecture guide explaining how GitHub Pages, Markdown, YAML Front Matter, Jekyll themes, and GitHub Actions compile plain text into a hosted static website."
---

# The Complete Guide to Static Publishing: GitHub Pages, Jekyll Architecture & Global Theme Bundles

Publishing technical documentation, troubleshooting guides, and multi-topic knowledge bases does not require renting servers, configuring databases, or writing repetitive HTML and CSS from scratch. Using **GitHub Pages** and **Jekyll**, plain-text Markdown files compile automatically into a styled, search-indexed static website hosted on a global CDN.

This guide covers the complete architecture—from domain routing and file compilation to theme customization, global theme selection, and turning your repository into a one-click reusable template.

---

## 1. Domain Routing & Repository Architecture

GitHub Pages uses strict repository naming conventions to determine how your site is routed on its edge servers:

| Repository Name | Resulting Live URL | Architectural Role |
| :--- | :--- | :--- |
| **`<username>.github.io`** (e.g., `mohitsinghwrkn.github.io`) | `https://mohitsinghwrkn.github.io/` | **Root / User Site.** Mapped directly to the top-level subdomain. Best for hosting a single master knowledge base across multiple folders. |
| **`<project-name>`** (e.g., `camera-fix`) | `https://mohitsinghwrkn.github.io/camera-fix/` | **Project Sub-Site.** Mounted as a subdirectory under your root domain. |

### Recommended Multi-Topic Folder Structure
Instead of creating separate repositories for every topic, maintain **one root repository** (`<username>.github.io`) organized into clean topical directories. Each `.md` file compiles to a standalone `.html` URL:

```text
mohitsinghwrkn.github.io/
├── _config.yml                              # Global site & theme settings
├── index.md                                 # Root landing page (/)
├── assets/
│   └── css/
│       └── style.scss                       # Optional custom CSS overrides
├── tech/
│   ├── acer-super-zx-camera-fix.md          # -> /tech/acer-super-zx-camera-fix.html
│   └── github-pages-jekyll-master-guide.md  # -> /tech/github-pages-jekyll-master-guide.html
├── cycling/
│   └── disc-brake-pad-alignment.md          # -> /cycling/disc-brake-pad-alignment.html
├── treks/
│   └── nag-tibba-gear-checklist.md          # -> /treks/nag-tibba-gear-checklist.html
└── cooking/
    └── cast-iron-seasoning-guide.md         # -> /cooking/cast-iron-seasoning-guide.html
