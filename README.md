# Great Lakes JUCO Stats

A recruiting board for Cleary University baseball: 2025-26 freshman stats for every junior college program in Michigan, Ohio, Indiana, Illinois and Wisconsin, plus commitments, coach notes, and where each JUCO sends its players.

Live at https://keeganbeckstrom-cu.github.io/Juco-Stats/

## What's on it

| Menu | What it shows |
|---|---|
| Home | Recruiting board: search, top uncommitted hitters and pitchers, the staff's latest notes and commitments, JUCOs by placement tier, favorites, league leaders |
| Players | Every freshman, filterable by letter, state, major and commitment |
| Teams | Every program, with tabs for each state and conference division |
| Leaders | Leaderboards, with a Rankings tab for the 0-100 composite score |
| Where They Go | Where each JUCO sends players (D1, D2, D3, NAIA in the five states, 2017-2027), placement tiers, each four-year school's JUCO sources, and how those transfers did (four-year OPS+/ERA+ and whether they became regulars). Its Transfer outcomes tab lists every transfer's JUCO and four-year lines side by side. The Player lookup tab searches every past transfer (2,336 players); each has a page with his JUCO line and OPS+ next to his four-year line, what the Projector says for his JUCO line, and a compare with any current freshman. Past players also come up in the header search |
| Projector | Every freshman's 2025-26 line projected to the four-year level (NAIA, D1, D2, D3): projected OPS+ or ERA+, the likely range, chance of becoming a regular, and the 10 most similar past transfers. Also takes a typed-in line for players not on the site |
| Research | The study behind the Projector, written up: the data, a step-by-step worked example, which JUCO numbers predict the next level, what each level does to a line, a back-test of the projections, playing-time odds, limits and sources |
| Commitments | Every freshman with a commitment: filter by level and JUCO state, counts by level, grouped by school, who entered it and when |
| Majors | Every listed or planned major and its players |
| Notes | Every coach note, with search and CSV export |

Glossary & methods and Sources are linked in the footer.

## How the numbers work

- **Freshman score (0-100).** Each stat is a percentile against every qualified freshman in all five states. Hitters (min. 25 AB): OPS 40%, BB/K 25%, ISO 20%, BA 15%. Pitchers (min. 10 IP): ERA 35%, IP 25%, K/9 20%, BB/9 12%, BAA 8%. Scores are stored in `stats.js`; if the cutoffs change, every score is recomputed.
- **Placement tier.** Each player a JUCO sent to a four-year school counts by level (D1 4, D2 2.5, NAIA 2, D3 1.5); players from the last three seasons count double; the total is divided by seasons + 3. Tier 1 Elite Pipeline 15+, Tier 2 Strong Feeder 10-15, Tier 3 Steady Feeder 6-10, Tier 4 Developing 3-6, Tier 5 Limited under 3.
- **Projector.** Hitters: four-year OPS+ = a + b × JUCO OPS+, fit separately for each level on 718 past transfers (at NAIA b ≈ 0.39, at D1 ≈ 0.25). Before the fit, a short line is pulled toward 100 by how much smaller it is than a typical study player's (214 PA), and OPS+ past 166 counts half; after it, projections above 110 are cut in half above 110 (the top ran high in back-testing). Pitchers: four-year ERA+ from JUCO K-BB% (fit on 502 transfers), with the same kind of sample-size pull (54 IP). Ranges are the real 10th–90th percentile misses of past transfers; regular-role chances are banded (very likely 75%+, likely 60-75%, toss-up 45-60%, unlikely 30-45%, long shot under 30%). Every Details page has a Show the math button.
- **Data cleaning.** 31 duplicate transfer entries were merged (nicknames, or one player under two JUCOs with the same four-year line); a player's second four-year school is kept in Transfer outcomes, marked 2nd stop, but left out of the model and Research numbers.
- **JUCO division.** NJCAA D1/D2/D3 from the NJCAA 2025-26 baseball listings and Region 4 and 24 standings. Bay College and Bryant & Stratton (OH) weren't listed.

## Coach sign-in, commitments and notes

Coaches sign in (top right) with their Cleary PDP login. Commitments and notes then save to the PDP's Supabase project and every coach sees the same data; only accounts with `profiles.role = 'coach'` can read or write them (tables `juco_commits` and `juco_notes`, set up by `supabase/juco_scouting.sql`, already run). Signed out, edits stay in that browser; after signing in, **Upload them** in the sign-in panel moves them over.

`commits.js` and `notes.js` hold older commitments and notes that everyone sees as a starting point.

## Data files

| File | What's in it |
|---|---|
| `stats.js` | Schools, players (bio, major, `x`/`ig` social handles), batting, pitching, scores |
| `transfers.js` | Where They Go data: `[JUCO id, four-year id, first season on that roster, name]`, plus covered schools and gaps |
| `four-year.js` | NCAA D1/D2/D3 and NAIA programs in the five states (level, conference, colors, logo) |
| `logos.js` + `logos/` | JUCO logos (image files, so browsers cache them) |
| `four-logos/` | Four-year school logos |
| `translation.js` | One file behind Transfer outcomes, the Projector and Research: 721 hitters and 504 pitchers who moved from these JUCOs to four-year programs (2017-2026) with stat lines on both sides, the projection model, and the Research page's summary numbers. Row layouts are described at the top of the file |
| `commits.js`, `notes.js` | Shared starting commitments and notes |

Where They Go was built from the Previous School field on every four-year roster, 2017-2027, plus The Baseball Cube (same player ID on a JUCO register and a later four-year register). On rosters without a Previous School column, JUCOs that share a town name (McHenry, Oakton, Kankakee, Lorain, Alpena, Vincennes, Cuyahoga, Schoolcraft) only count when The Baseball Cube confirms the player.

## Editing the code

The site's code is split by area in `src/` and joined into `app.js`:

| File | Area |
|---|---|
| `00-core.js` | Data setup, DOM helpers |
| `10-coach-data.js` | Supabase sign-in and shared data |
| `20-scouting.js` | Commitments, notes, four-year school picker, majors |
| `30-tables.js` | Formatting, columns, table component, rankings, leaderboard boxes |
| `40-home.js` | Home page (recruiting board), favorites |
| `50-players-teams.js` | NJCAA divisions; player, team, state, division, leaders, rankings, players, sources and majors pages |
| `60-where-they-go.js` | Where They Go, placement tiers, four-year school pages |
| `62-outcomes.js` | Transfer outcomes page and the outcome columns and summary on Where They Go pages |
| `63-past-players.js` | Player lookup page and past-player profile pages |
| `65-projector.js` | Projector page and the projection box on player pages |
| `67-research.js` | Research page |
| `70-notes-glossary.js` | Notes, glossary and commitments pages |
| `80-router-search.js` | Page routing, search, mobile view |

After editing anything in `src/`, run `./build.sh` to rebuild `app.js`, then raise the `?v=` number in `index.html` so browsers load the new version. `great-lakes-juco-stats.zip` is a download of the whole site.

## Hosting

GitHub Pages from the `main` branch, root folder. Pushing to `main` updates the site in about a minute.
