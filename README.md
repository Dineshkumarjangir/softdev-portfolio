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
- Project enquiries are delivered to `softdevdeveloper21@gmail.com` through EmailJS.
- `/reviews` page with ratings and feedback stored only in the current browser (`softdev-reviews`).

## EmailJS setup

1. Create an EmailJS email service and a template. Set the template's **To Email** field to `{{to_email}}` (or directly to `softdevdeveloper21@gmail.com`).
2. Add these template variables: `to_email`, `from_name`, `from_email`, `reply_to`, `company`, `project_type`, and `message`. Use `reply_to` as the reply-to address.
3. Copy `.env.example` to `.env` and set `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, and `VITE_EMAILJS_PUBLIC_KEY` from your EmailJS account.
4. Restart the Vite server after changing `.env`.

The EmailJS public key is intended for browser use; configure EmailJS allowed origins and rate limits for the deployed site. The project form displays a direct email fallback if EmailJS is not configured or a send fails. Visitor ratings are separate and remain local to the current browser; they are not shared, independently verified, or presented as client testimonials.
