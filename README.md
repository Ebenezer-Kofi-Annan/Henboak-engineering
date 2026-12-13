# HenBoak — website redesign

A responsive one-page website for HenBoak Engineering & Construction Ltd, built with plain HTML, CSS and JavaScript. No install, framework or build step is needed. All photos and fonts are stored locally.

## Run it

Open `index.html` with the VS Code Live Server extension, or run:

```powershell
python -m http.server 5500 --bind 127.0.0.1
```

Then open **http://127.0.0.1:5500**. You can also double-click `index.html`.

## Structure

```text
Henboak/
├── index.html             All page content
├── css/main.css           Styles: colours, fonts, layout, animations
├── js/
│   ├── projects.js        The project list (names, photos, descriptions)
│   ├── main.js            Interactions: menu, slideshow, filters, dialog, form
│   └── assistant.js       HenBoak Assistant chat (answers and handoffs)
├── assets/
│   ├── fonts/             Archivo + Inter and their licenses
│   └── images/
│       ├── brand/         Logo
│       ├── hero/          Hero slideshow photos
│       ├── projects/      Portfolio photos
│       ├── site/          On-site and completed-building photos
│       ├── partners/      Partner logos
│       └── team/          CEO portrait
├── robots.txt / sitemap.xml  Help search engines find the site
└── docs/
    ├── seo-guide.md       Plan for ranking on Google (for the CEO)
    ├── content-notes.md   Items for the client to confirm before launch
    └── asset-sources.json Where every image came from
```

## Common edits

- **Colours, fonts and spacing:** the `:root` variables at the top of `css/main.css`.
- **Text and contact details:** `index.html`.
- **Projects:** add a photo to `assets/images/projects/`, then add an entry in `js/projects.js`. Filters and counts update automatically.

## HenBoak Assistant

The chat button in the bottom-right corner opens the HenBoak Assistant. It answers common questions (services, projects, location, quotes, contact) from the company information in `js/assistant.js`, and passes visitors on to WhatsApp, phone or the enquiry form. Edit the `topics` list in that file to change or add answers. It runs in the browser with no server or fees. To connect a real AI model later, set `AI_ENDPOINT` to a small server that holds the API key.

## Enquiry form

The form sends enquiries through [FormSubmit](https://formsubmit.co) to **info@henboakengineering.com**, with copies to projects@henboakengineering.com and henboakengineeringconstruction@gmail.com. To change the recipients, edit the form `action` and the hidden `_cc` field in `index.html`, and `FORM_ENDPOINT` in `js/main.js`.

**One-time activation:** the first enquiry sent triggers an activation email from FormSubmit to info@henboakengineering.com. Someone with access to that inbox must click **Activate Form**; enquiries are delivered after that.

See `docs/content-notes.md` for the remaining items to confirm with the client before launch.
