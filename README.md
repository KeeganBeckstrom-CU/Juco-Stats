# Great Lakes JUCO Stats

2025-26 freshman batting and pitching stats for every junior college baseball program in Michigan, Ohio, Indiana, Illinois and Wisconsin.

## Put it online with GitHub Pages
1. Create a new public repository on GitHub (for example `juco-stats`).
2. Upload every file in this folder (`index.html`, `style.css`, `app.js`, `stats.js`, `logos.js`, `commits.js`, `four-year.js`, `transfers.js`, the `four-logos` folder, plus the icon files and `site.webmanifest`) to the repository's main branch.
3. In the repository go to **Settings > Pages**, set **Source** to "Deploy from a branch", pick `main` and `/ (root)`, and save.
4. After a minute the site is live at `https://<your-username>.github.io/<repo-name>/`.

## Player socials
Each player in `stats.js` can carry `x` (X handle) and `ig` (Instagram handle). They show as icons next to the player's name and as buttons on the player page. Handles came from PBR profiles, SportsRecruits profiles, and X profiles whose bio names the player's college or high school.

## Commitments
`commits.js` lists players who have committed to another school, one line per player: `"player-id": "School name",` (the id is the end of the player's page link, e.g. `#p-gavin-crowley-hfc`). Use the school's name exactly as it appears in `four-year.js` to get its logo and colors; any other name shows as an "Other" school.
On any player page, **Add commitment** opens a searchable list of every NCAA D1, D2, D3 and NAIA baseball program in Michigan, Ohio, Indiana, Illinois and Wisconsin (filter by level and state), plus an **Other school** option to type one in. Picks save in that browser right away; the Players page's **Copy commits.js** button copies the full file, browser edits included, ready to paste over `commits.js` and push.
`four-year.js` holds those schools (level, conference, state, team colors, logo). Logos are in `four-logos/` (from ESPN); a few link to the school's athletics site, and schools with no logo show a monogram in their colors.

## Majors
The **Majors** page lists every major with a player count; each one opens a page of every freshman with that major (listed and/or planned). Majors anywhere on the site link to that page. The Players page also filters by major group and by major type: listed + planned, listed only, or planned only ("(planned)" majors come from FieldLevel).

## Where They Go
The last menu item shows where each JUCO sends players: NCAA Division I and NAIA programs in MI, OH, IN, IL and WI, by season (2017-2027). D1, D2, D3 and NAIA programs are all included. Click any school badge to see the players from that JUCO who went there, or open a four-year school's page to see every JUCO player it added. D1 columns carry a tier read: **D1 pipeline** (10+ D1 players in the last three seasons), Regular D1 feeder (5-9), Occasional D1 (1-4) or No recent D1. NAIA columns show which NAIA programs already recruit a JUCO. Buttons switch the bars and destinations between D1, NAIA and both. Each JUCO has its own page listing every player and his school, each team page has a Where They Go box, and a second table shows each program's main JUCO sources.
The data is in `transfers.js`, built from the previous-school field on those rosters. Gaps (unreadable roster histories, NAIA rosters without a previous-school column) are listed at the bottom of the page.

Sources: the Previous School field on every D1 and NAIA roster, plus The Baseball Cube. A player with the same Cube player ID on a JUCO register and a later four-year register counts for that JUCO, which fills in NAIA schools whose rosters skip Previous School (mostly 2022 on). Grand Rapids CC rosters were also name-matched against Cube's four-year registers.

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

## Notes
Every player page, JUCO team page and four-year school page has a Notes box that saves as you type. A 📝 next to a player's name means he has a note. The Notes page (last menu item) lists every note with search, filters and CSV export. Notes are kept in the browser they were typed in; to make them show on every device, use **Copy notes.js** on the Notes page and replace `notes.js` in the repo with it.

## Placement tiers
Every JUCO gets a placement score: each player it sent to a four-year school counts by level (D1 4, D2 2.5, NAIA 2, D3 1.5), players from the last three seasons count double, and the total is divided by seasons + 3 so it reads as points per season. Tiers: **1 Elite Pipeline** 15+, **2 Strong Feeder** 10-15, **3 Steady Feeder** 6-10, **4 Developing** 3-6, **5 Limited** under 3. The tier shows on every player page (under School, with a level breakdown and top destinations), on Where They Go, and on each team's Where They Go box.

## JUCO division
Each junior college shows its NJCAA baseball division (D1 full scholarships, D2 tuition/fees/books, D3 no athletic aid) on its team page, team cards, player pages and Where They Go, where you can also filter by it. Source: NJCAA 2025-26 baseball division listings and the Region 4 and Region 24 standings. Bay College and Bryant & Stratton (Ohio) weren't listed and show "NJCAA ?".

## Shared coach data (Supabase)
Coaches sign in (top right, **Coach sign in**) with their Cleary PDP login. Commitments and notes then save to the PDP Supabase project and are shared by every coach; only accounts with `profiles.role = 'coach'` can read or write them. Signed out, the site works as before and edits stay in that browser (sign in and use **Upload them** to move them over).

One-time setup: open the PDP project in Supabase > SQL Editor and run `supabase/juco_scouting.sql`. It adds two tables (`juco_commits`, `juco_notes`) with coach-only access and doesn't touch any existing PDP table.
