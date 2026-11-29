# Great Lakes JUCO Stats

2025-26 freshman batting and pitching stats for every junior college baseball program in Michigan, Ohio, Indiana, Illinois and Wisconsin.

## Put it online with GitHub Pages
1. Create a new public repository on GitHub (for example `juco-stats`).
2. Upload every file in this folder (`index.html`, `style.css`, `app.js`, `stats.js`, `logos.js`, `commits.js`, plus the icon files and `site.webmanifest`) to the repository's main branch.
3. In the repository go to **Settings > Pages**, set **Source** to "Deploy from a branch", pick `main` and `/ (root)`, and save.
4. After a minute the site is live at `https://<your-username>.github.io/<repo-name>/`.

## Player socials
Each player in `stats.js` can carry `x` (X handle) and `ig` (Instagram handle). They show as icons next to the player's name and as buttons on the player page. Handles came from PBR profiles, SportsRecruits profiles, and X profiles whose bio names the player's college or high school.

## Commitments
`commits.js` lists players who have committed to another school, one line per player: `"player-id": "School name",` (the id is the end of the player's page link, e.g. `#p-gavin-crowley-hfc`). Commitments show on the player page and in the Committed column on the Players page, which also has a Commitment filter.
On any player page, **Add commitment** saves a school in that browser right away. Those edits are only on that device until they are added to `commits.js`: the Players page shows a **Copy commits.js** button that copies the full file, including browser edits, ready to paste over `commits.js` and push.

## Majors
The Players page filters by major group and by major type: listed + planned, listed only, or planned only ("(planned)" majors come from FieldLevel).

## Google search
Every player page has a Google button that opens a new tab searching the player's name.

## Mobile view
The button at the top right switches between the desktop layout and a phone layout (bigger tap targets, menu grid, pinned player-name column). Phones start in the mobile layout; the choice is remembered per browser.

## Updating stats
All numbers live in `stats.js`; team logos are in `logos.js`. Replace those files and push to update the site.
Pages use links like `#p-player-name-team`, `#t-team`, `#lg-michigan`, `#d-michigan-mccaa-eastern`, `#leaders`, `#rankings`.

After changing any file, raise the `?v=` number on its link in `index.html` so browsers load the new version right away.

## Icons
`favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` and `icon-maskable-512.png` are the browser-tab and home-screen icons; `site.webmanifest` tells phones to use them when the site is added to the home screen.
