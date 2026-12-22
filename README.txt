Maximilian Fona — Portfolio
https://maxfona.me

Static HTML, CSS and JavaScript. No framework, package install or build-time dependencies.

Run locally:
  python3 -m http.server 8000
  Open http://localhost:8000

Edit:
  index.template.html   Homepage structure and copy
  projects.js          Project data
  styles.css           Layout, themes and responsive design
  brand-mark.svg       Shared inline vector logo
  favicon-mf-v3.svg    Browser icon (PNG/ICO, touch and pinned-tab variants)
  social-preview.png   Professional link preview
  *-demo.html/.js/.css  Interactive labs
  case-studies.mjs     Case-study generator
  footprint.mjs       Build-time asset sizes
  pagespeed.html      Dated Lighthouse measurements
  build.mjs            Generates deployable files

After editing, run:
  node build.mjs

Commit the updated source and generated files. Netlify publishes the repository root.
The build creates index.html, case-study pages, api/projects.json, and the portable HTML export.

The labs run locally in the browser except the opt-in Fieldcast weather requests. SQLite loads its bundled engine on the first query; payment and Flask data are simulated. Saved projects and notebook entries are local to the visitor’s browser. Motion respects the reduced-motion preference.
