# SOFTdev

A responsive SOFTdev studio portfolio built with React, TypeScript, and Vite.

## Run locally

```sh
npm install
npm run dev
```

Create and lint a production build with:

```sh
npm run build
npm run lint
```

## Features

- Responsive landing page with services, selected work, skills, and a six-step delivery process.
- Persistent day/night theme (`softdev-theme` in local storage).
- Filterable nine-template library; requesting a template pre-fills the project enquiry.
- Project enquiry and visitor feedback have separate forms and submit buttons.
- Project enquiries can include one PDF attachment up to 5 MB.
- Project enquiries are validated and sent by the Cloudflare Worker through EmailJS.
- `/reviews` page with ratings and feedback stored only in the current browser (`softdev-reviews`).

## EmailJS setup

1. Create an EmailJS email service and a template. Set the template's **To Email** field to `{{to_email}}` (or directly to `softdevdeveloper21@gmail.com`).
2. Add these template variables: `to_email`, `from_name`, `from_email`, `reply_to`, `company`, `project_type`, and `message`. Keep the template's sender address fixed to the SOFTdev email and use `reply_to` for the visitor's address.
3. In the template's **Attachments** tab, add a **Form File Attachment** and set its parameter name to `project_pdf`.
4. In Cloudflare, open **Workers & Pages → softdev → Settings → Variables and Secrets** and add runtime variables `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, and `EMAILJS_PUBLIC_KEY`. Redeploy after saving.
5. For local Worker development, copy `.dev.vars.example` to `.dev.vars` and fill in the same values. Never commit `.dev.vars`.

The browser sends project details and an optional PDF to the Worker; the Worker validates the fields, PDF signature and size, rate-limits submissions, and sends the email with the PDF attached. Only one PDF up to 5 MB is accepted. The visitor's email address is not verified, so treat `reply_to` as untrusted. Allow the Worker domain in EmailJS if your account uses an origin allowlist. Visitor ratings are separate and remain local to the current browser; they are not shared, independently verified, or presented as client testimonials.

## Deploy to GitHub Pages

1. In **Settings → Pages**, set the source to **GitHub Actions**.
2. Push to `main` or manually run the **Deploy portfolio to GitHub Pages** workflow.

The workflow builds the app and deploys it to `https://dineshkumarjangir.github.io/softdev-portfolio/`. The project form uses the Cloudflare Worker API from this site.

## Deploy to Cloudflare Workers

1. Connect the GitHub repository to a Cloudflare Worker and use the repository root as the root directory.
2. Set the build command to `npm run build:cloudflare` and the deploy command to `npm run deploy:cloudflare`.
3. Add the EmailJS values as Worker runtime variables under **Settings → Variables and Secrets**.
4. Deploy the `main` branch. The `wrangler.jsonc` configuration publishes `dist` as static assets, enables SPA routing, and sends `/api/*` requests to the Worker.

The Cloudflare build uses `/` as its asset base; the GitHub Pages build continues to use `/softdev-portfolio/`.
