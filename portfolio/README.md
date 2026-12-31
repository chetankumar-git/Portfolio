# Chetan Kumar Guguloth — Developer Portfolio

A clean, minimalist, responsive personal portfolio built strictly with **HTML5**, **CSS3**, and **Vanilla JavaScript** (no frameworks, build tools, or external JS libraries).

## Project Structure

```text
portfolio/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   ├── images/
│   │   ├── profile.jpg
│   │   ├── shopping-assistant.png
│   │   └── rural-health-link.png
│   ├── certificates/
│   └── resume/
│       └── Chetan_Kumar_Resume.pdf
└── README.md
```

## Customization Checklist

Drop your real assets into the folders below — the site automatically switches from its clean placeholders to your files without editing any code:

1. **Profile Photo**: Already added at `assets/images/profile.jpg`.
2. **Project Screenshots**:
   - `assets/images/shopping-assistant.png` (recommended: 16:10 aspect ratio, e.g. 1280×800px).
   - `assets/images/rural-health-link.png` (recommended: 16:10 aspect ratio, e.g. 1280×800px).
3. **Resume PDF**: Save as `assets/resume/Chetan_Kumar_Resume.pdf` to activate direct download from the navbar and hero buttons.
4. **Certificates**: Save certificate images/PDFs in `assets/certificates/` and replace the placeholder labels in the **Certifications & Learning** section of `index.html` with verified credential links once available.
5. **Project Links**: Replace the `aria-disabled="true"` placeholder button in `index.html` for:
   - Smart Rural Health Link — GitHub repository URL (`https://smart-rural-health-link-ui.vercel.app/` is already connected)
6. **SEO / Deployment URLs**: Update the commented canonical URL, `og:url`, and `og:image` tags in `index.html` once deployed to your domain.

## Verified Links Included

- GitHub: `https://github.com/chetankumar-git`
- LinkedIn: `https://linkedin.com/in/chetankumar03`
- AI-Powered Shopping Assistant Live Demo: `https://t.me/ShopMateAI_bot`
- Smart Rural Health Link Live Demo: `https://smart-rural-health-link-ui.vercel.app/`

## Contact Form Behavior

Because this is a static site with no backend mail service configured, the contact form validates user input in JavaScript and uses a transparent `mailto:` fallback that prepares a pre-filled draft in the visitor's email client (`chetankumarguguloth@gmail.com`). To accept submissions directly in the browser later, connect the form to a service such as Formspree, Web3Forms, or a custom API endpoint.

## Running Locally

Open `index.html` directly in a browser, or serve the `portfolio/` directory with any static HTTP server (for example `python -m http.server 8000` or VS Code Live Server) so asset availability checks work as they do in production.
