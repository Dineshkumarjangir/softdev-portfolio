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
- Contact form that validates details and opens a prefilled email draft to `softdevdeveloper21@gmail.com`.
- `/reviews` page with ratings and feedback stored only in the current browser (`softdev-reviews`).

The contact form does not send email automatically, and locally stored feedback is not shared, independently verified, or presented as client testimonials.
