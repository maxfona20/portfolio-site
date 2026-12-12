MAXIMILIAN FONA / PORTFOLIO VOL. 02

OPEN THE WEBSITE
Open index.html directly in a browser, or upload this whole folder to a static
website host. No installation, account, framework, or build step is required.
The standalone Maximilian-Fona-Portfolio.html embeds all styles, scripts, and
the public resume PDF. It is ready to use by itself, including offline.

WHAT IS NEW
- Oversized typography, an ink and mint palette, and a complementary light theme.
- A draggable wireframe sculpture with three forms: knot, orbit, and wave.
- Original interface illustrations and detailed project dialogs.
- Category and technology search, grid/list views, and saved projects.
- A request playground with endpoint selection, token checks, and 200/401 flows.
- A playable wallet concept in the Mock Venmo project, with fictional payments.
- A command menu: press Command/Ctrl K or / to navigate, find a project, download
  the resume, open saved projects, switch themes, or choose a random project.
- Expandable experience, linked skill chips, scroll progress and section tracking.
- Actual canvas and layout-shift observations under "Under the hood".
- The original local project notebook, with edit, delete, undo, and JSON export.

EDITING THE SITE
index.template.html  Main page content and structure
projects.js          Resume-aligned project data used by the cards and dialogs
lab.html             Request playground markup
notebook.html        Local notebook markup
styles.css           Layout, themes, responsive behavior, and visual artwork
preferences.js       Applies saved appearance and motion before the first paint
script.js            Navigation, projects, search, saved items, and dialogs
sculpture.js         Canvas geometry, interaction, and animation lifecycle
lab.js               Simulated request journey
wallet.js            Simulated payments, validation, and in-memory activity
notebook.js          Local notebook using the original storage format
build.mjs            Optional build script using only built-in Node.js modules
Maximilian-Fona-Resume.pdf  Public resume PDF

After editing templates or project data, run "node build.mjs" in this folder.
It updates index.html and the standalone Maximilian-Fona-Portfolio.html. There
are no packages to install. Editing index.html directly also works, but a later
build will replace it with the templates.

ACCURACY AND DEMOS
Resume details remain the source of truth. Certifications are listed as in
progress. The project artwork is original concept artwork, not screenshots of
the original products. The request playground and wallet run entirely in the
browser; all responses, recipients, and wallet funds are fictional. They are
not live backend services or real payment integrations. The wallet resets when the page is reloaded or the visitor resets the demo. Projects with public source link directly to their own repositories. There is no portfolio analytics. The live Fieldcast preview requests weather only after a visitor searches or selects an example city.

STORAGE AND ACCESSIBILITY
Saved projects and notebook entries stay in the current browser and origin.
Storage varies for file URLs. Export notebook entries before changing devices,
origins, browsers, or clearing data. The notebook keeps its previous storage
key and data format; it does not publish changes. Corrupt or unavailable storage
falls back to temporary memory without overwriting unreadable saved data.

Essential portfolio content and resume downloads are available without scripts.
Motion honors the operating system setting, with an additional pause control.
The canvas caps resolution and frame rate, and stops when hidden or offscreen.
Keyboard focus, Escape, mobile navigation, and native dialogs are supported.

RECRUITER UPDATE
- The homepage links directly to a shareable CSE 380 case study and a résumé.
- Project counts are derived at build time. Source links are shown only for
  projects with public, project-specific repositories.
- On Netlify, use the repository root as the publish directory. Run
  node build.mjs after edits and commit the generated HTML along with the sources.

CASE STUDIES AND PROJECT DATA
The build generates the Flask, Manoo, and Fieldcast pages under case-studies/.
/api/projects.json is a versioned, read-only JSON export of the public project catalog.
The ARM64 comparison visualizes the coursework transforms in the browser.
Fieldcast uses Open-Meteo for live city search and five-day weather.

SITE FOOTPRINT
The Under the Hood panel measures the hosted homepage HTML and its linked
stylesheets, scripts, and favicon as raw build bytes. It excludes optional
downloads, other pages, weather responses, compression, and browser caching.
Run node build.mjs after changes to refresh the sizes.

PLAYGROUND VIEWS
Exploration contains the complete project catalog and case-study links.
Technical groups the interactive ARM64, C++, algorithms, and SQLite labs
with the existing Flask, weather, wallet, notebook, and API demos. Deep links
open the right tab. SQLite uses a local, on-demand browser engine and fictional data.

PAGESPEED INSIGHTS
Under the Hood also shows the dated Google Lighthouse scores for the hosted
homepage. Update pagespeed.html with a new measured report and its two profile
links, then run node build.mjs. The scorecard never contacts Google on page load.
