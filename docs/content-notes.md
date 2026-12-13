# Content and image notes

## Sources

- Company, founder, services, contact details, and summary figures: https://www.henboakengineering.com/
- Original project names and their matching photographs: https://www.henboakengineering.com/projects
- Further service descriptions: https://www.henboakengineering.com/services
- Background: https://www.henboakengineering.com/about-us

`docs/asset-sources.json` records the exact original and downloaded URL for each local image. The selection includes only company-uploaded media from the existing HenBoak site, rather than photographs from reference websites or stock images included in the Wix template. Images were downloaded at practical display sizes without intentionally upscaling the originals. Photographic PNGs are served as compressed JPEGs by the public Wix image endpoint; the original source URLs remain in the manifest.

The `hero/` slides (other than `construction-site.jpg`) and the `site/` folder come from the unnamed photo gallery on the current HenBoak homepage. They show HenBoak crews and completed buildings, but the current site does not say which project each photo belongs to, so the redesign uses them without project names. Ask the client to name them if they should be tied to specific projects.Two further partner logos on the current site (Ghana Contractors, which is actually Ghana's national coat of arms, and a low-resolution Afigya Kwabre District logo) were left out.

The design takes inspiration from the clear hierarchy and construction photography discussed in this chat. Layout, CSS, and interactions are original to this prototype.

## Client review before publication

- Confirm the current **27+ projects, 50+ professionals, 40+ partners**, and **2017** establishment date. These are carried over from the current homepage.
- Confirm the public spelling of the project names, including OMESS and ODOMASE.
- Request descriptions of the exact role, scope, dates, and outcomes for the featured projects. The prototype deliberately does not invent these details.
- Confirm current image publication rights, permission to display partner logos, and contact/social links.
- Request the original vector logo if available. The existing downloadable logo is a square JPEG; the header preserves it alongside a readable text wordmark.
- Confirm the status of the Canadian office. The existing About page and footer describe it differently; this version leads with the Ghana office and makes no Canadian operating-office claim.
- Approve the refreshed marketing copy and proposed three-stage project approach.
- Activate FormSubmit for info@henboakengineering.com: the first enquiry triggers an activation email that must be confirmed from that inbox. Confirm that info@, projects@ and the Gmail address should all receive enquiries.
- Review privacy information appropriate to the eventual form service and analytics choices before launch.

## Fonts

Archivo (headings, variable width and weight) and Inter (body text) are served locally from `assets/fonts/`. Their SIL Open Font License files are included alongside them. No external font requests are needed during normal page visits.
