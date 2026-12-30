# Portfolio: design

Status: **approved by the owner on 29 December 2026.**

Look and feel: open `preview/portfolio-preview.html`. Seven panels work on both sides, and one project page (Dues) is drawn. Its text comes from your LinkedIn details, the plan and your live sites' own descriptions.

## 1. Purpose

**For:** recruiters and hiring managers with a minute to spare, engineers who will look closer, and people who may want to work with you.

**Job:** answer three questions. What does this person do? Can they really do it? How do I reach them?

**Success:** someone who has never heard of FHIR understands your career in a minute. Someone who knows FHIR opens the other side and finds correct data.

**Not in version 1:** a blog, accounts, an admin screen, a chatbot, visitor tracking, other languages, a working FHIR server.

**Would be a failure even if it worked:** looking like a hospital website, claiming something you didn't do, naming a client, or showing "valid FHIR" that isn't.

## 2. Look and feel

The idea is a **folded leaflet with two sides**. One side is for people, the other for machines, and both say the same thing.

- **The fold** is the layout. Seven panels stand side by side; the open one is wide and the rest are narrow strips you can read and pick. On phones and small tablets they stack
- **The turn** is the signature. One switch turns the whole leaflet over. Each strip then shows the name of its FHIR record type
- **Follow a fact:** pick any job and the leaflet turns to that exact record
- **Colour:** persimmon `#FF6B45` for the first panel and for anything chosen; oxblood `#3B0A1E` for text and the data side; pale paper folds `#FBF8F9` and `#EFE2E7`. No white-and-blue, green, crosses or heartbeats
- **Type:** Hedvig Letters Serif for reading, Hedvig Letters Sans for controls, Spline Sans Mono for data only. All free, and served from the site itself
- **Motion:** opening and turning only, always in answer to a click. With reduced motion, changes are instant
- **One look, no dark mode:** the data side is already the dark one

## 3. Screens

| Screen           | What it does                                                              |
| ---------------- | ------------------------------------------------------------------------- |
| **Sudharsanan**  | Name, role, one sentence, "Turn me over"                                  |
| **Work**         | Four roles, and a timeline with the MSc running alongside                 |
| **Study**        | MSc, BSc, school                                                          |
| **Skills**       | What you build with, and what you break things with                       |
| **Projects**     | Five sites open, four being designed, with a live sign for each open site |
| **Recognition**  | Five certificates, two awards                                             |
| **Contact**      | Form, LinkedIn, GitHub. No email address or phone number                  |
| **Project page** | One per project: problem, how it fits together, choices, what you learned |
| **CV**           | A plain page made for printing, and the same as a PDF                     |
| **Not found**    | Says so, and links to the seven panels                                    |

- Each panel has its own link, such as `/#work`. Back and Forward work
- All text is in the page before any script runs. Without scripts, every panel is open and both sides can be read
- The CV is made from the same data, so it cannot disagree with the site

## 4. One source, two sides

The career is written once, in one data file. The build makes both sides, the CV and the search-engine data from it.

| Panel                            | FHIR R4 record                      | Why this one                                                                  |
| -------------------------------- | ----------------------------------- | ----------------------------------------------------------------------------- |
| Sudharsanan, Study, certificates | `Practitioner` with `qualification` | Made for a professional's identity and qualifications                         |
| Work                             | `PractitionerRole`, one per job     | Has the organisation, title and dates                                         |
| Skills                           | `List`                              | FHIR has no field for a professional's skills, so a list is the honest choice |
| Open sites                       | `Endpoint`                          | A named address with a status                                                 |
| Sites being designed             | `Task`, status `draft`              | They have no address yet                                                      |
| Awards                           | `Basic`                             | FHIR's own type for things it has no type for                                 |
| Contact form                     | `Communication`                     | Fills in as the visitor types. Never published                                |

- The build also saves each record as a file, and all of them as one `Bundle`, so anyone can download and check them
- **FHIR does not mean "medical record" here.** Every record describes a professional. None uses `Patient`

**Checked on every push**

1. A quick structural check with Medplum's open-source validator
2. The official HL7 validator. A failed check stops the release
3. Each fact on the reading side must appear on the data side

What I tested on 29 December:

- **Structural check:** all 22 records and message samples pass. I broke four records on purpose. It caught a missing address, an unknown field and a bad date, but **missed an invalid status code**
- **Official HL7 validator:** the 18 career records pass with no errors, and it caught that invalid status code. This is why both checks are required
- It gave one recommendation for each record: include a short readable summary. The build will add one to every record from the reading side's own words, so each record carries both sides
- It ran without HL7's online code service, so codes from outside FHIR's own lists were not checked. We use none today

The data side says that every version passes HL7's validator before it is published. That stays true only while no pull request is merged with a failing check.

## 5. Projects

- Lines about each site come from the site's own description. You approve the wording
- **Project pages** need your words for what you learned. Until you give them, the section is left out
- A project moves from "being designed" to "open now" by changing one line of data
- **Live signs** say "Up" or "Not answering" in words, with the time of the last check. If the check itself fails, the sign says "Not checked" and never guesses
- **SPA Tours** is left out until you decide

## 6. How it is built

| Part                   | Choice                                         | Why                                                          |
| ---------------------- | ---------------------------------------------- | ------------------------------------------------------------ |
| Pages                  | Astro 7 and TypeScript, fully prebuilt         | Fast, never sleeps, and requests for prebuilt files are free |
| Interaction            | Small plain scripts, no UI framework           | Two behaviours don't need one                                |
| Contact and live signs | One small Cloudflare Worker with two addresses | The only parts that need a server                            |
| Spam check             | Cloudflare Turnstile                           | Free, and usually needs no puzzle                            |
| Email                  | Resend                                         | Already connected                                            |
| Site checks            | UptimeRobot                                    | Already connected; 1 of 50 monitors in use                   |

**Limits that shape it**

| Limit                                                                      | What we do                                                                 |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Workers Free: 100,000 requests a day, shared with BatchWatch and TrustDesk | Only the form and live signs use any                                       |
| Workers Free: 5 timed jobs per account, shared                             | Use none. Live signs refresh when someone visits, at most every 10 minutes |
| Resend without a domain delivers only to your own account's address        | Enough for this form. Visitors get no automatic reply                      |
| Resend Free: 100 emails a day, shared with your other projects             | Limit messages per visitor                                                 |
| UptimeRobot Free: 10 API calls a minute                                    | One saved answer serves every visitor                                      |

**Still to confirm while building:** which UptimeRobot figures a read-only key can read, and whether Cloudflare's own rate limiter is on the free plan. If not, live signs show up or down without a percentage, and Turnstile carries more of the spam protection.

## 7. Contact form

1. The visitor writes a name, email address and message. Mistakes are explained beside the button and nothing typed is lost
2. The Worker checks lengths, the email format, Turnstile and the visitor's recent count
3. Resend sends it to you, with the visitor's address set as the reply address
4. The leaflet turns over and shows their message as a finished `Communication`

If sending fails, the form says so, keeps the text and offers LinkedIn. Messages are not stored on the site or written to logs.

## 8. Security and privacy

| Threat                                 | Protection                                                                        |
| -------------------------------------- | --------------------------------------------------------------------------------- |
| Spam through the form                  | Turnstile checked on the server, a limit per visitor, size limits                 |
| Someone adding hidden email recipients | Text is sent as text. The recipient is fixed on the server                        |
| Code hidden in a message or name       | Everything typed is shown as text. A strict content policy blocks unknown scripts |
| Leaked keys                            | Kept in Cloudflare's settings, entered by you. Secret scan on every push          |
| Copying your address from the site     | Email address never appears in pages, data, code or errors                        |
| Harmful package updates                | Fixed versions, dependency scan, updates arrive as pull requests                  |

No cookies of our own and no analytics. If you later want visitor numbers, that is a separate decision.

## 9. Quality bar

- WCAG 2.2 AA: keyboard use, visible focus, screen-reader names, 44 px touch targets, text contrast
- Lighthouse 95 or better on phones for speed, accessibility and search
- First load under 150 KB, fonts included
- Works in current Chrome, Safari, Firefox and Edge, from 320 px wide
- Search: titles, descriptions, sitemap, share image, and `Person` structured data from the same source
- Tests: data rules, FHIR checks, form handling, and a browser journey on phone and desktop sizes

## 10. Approaches considered

|                                           | Trade-off                                                                              |
| ----------------------------------------- | -------------------------------------------------------------------------------------- |
| **A. The Living Record** (you chose this) | Shows your specialism directly. Needs care not to look clinical                        |
| B. The Case File                          | Fits your forensics degree, but says more about security than healthcare               |
| C. The Line                               | Warm and memorable, but says least about your work, and ClaimReady already uses a line |

For the build, I also considered a real FHIR server. It would add a database, upkeep and attack surface to show data that rarely changes. Prebuilt files show the same thing for free.

## 11. Slices

Each slice is a pull request with checks and a preview.

1. **Foundation:** repository, `CLAUDE.md`, `README.md`, decision notes, skills, checks, and a near-empty page on Cloudflare
2. **The record:** data file, both FHIR checks, published record files
3. **The leaflet:** seven panels, the turn, follow a fact, phone layout, no-script version
4. **Projects and CV:** project pages, printable CV and PDF
5. **Contact and live signs:** Worker, Turnstile, Resend, UptimeRobot
6. **Polish and review:** accessibility, speed, search, code review, security review
7. **Launch:** after the other five sites, unless you say otherwise

Until launch, the site asks search engines to stay away and nothing links to it. Anyone who has the address could still open it.

Skills in the repository: Ponytail, UI UX Pro Max, frontend design and web design guidelines, copied from the vetted versions in Dues, plus official ones for Astro and Cloudflare after I read them and check their licences.

## 12. Decisions for you

**Settled:** the design and preview are approved, the repository is public, and the address is `portfolio.sudharsanan.workers.dev`.

**Before slice 4**

- Should SPA Tours appear, and is it client work?
- Do you have a CV to match, or is the one made from this data enough?
- Certificate dates and links, if you want them shown
- What you learned from each project, in your words
- Do you want a photo? The design works without one

**Before slice 5:** your yes to six new free UptimeRobot monitors, one for each open site and one for this one.

## 13. Sources

[Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [static asset pricing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), [Turnstile](https://developers.cloudflare.com/turnstile/get-started/), [Resend without a domain](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain), [UptimeRobot API](https://uptimerobot.com/blog/introducing-the-uptimerobot-v3-api). Checked 29 December 2026. Resend's daily figure comes from the approved plan.
