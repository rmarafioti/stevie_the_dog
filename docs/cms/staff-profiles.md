# Staff Profiles

How a client website shows its team: a team page listing its staff, and a page for each person. It builds on `client-website.md` in this folder: profiles are fetched through its cmsFetch() (Fetching CMS data), their images follow its Images section, and its revalidate route refreshes them.

A site shows staff profiles only once the site owner has added Staff Profiles and Rich has wired the team page and set the ability live. Nothing below is built until then: getStaffProfiles.js, getStaffProfile.js and the two crop remotePatterns entries are added when the site first shows a team. `docs/site.md` says whether this site shows staff profiles, where, and its frame (square or portrait).

## The staff profile routes

Two routes, each with the header from `client-website.md` → The API this website calls, server side only.

GET {HEADLESS_CMS_API_URL}/api/public/staffProfiles is the team page. Success: 200 { "data": PublicStaffProfileSummary[] }.

GET {HEADLESS_CMS_API_URL}/api/public/staffProfiles/:slug is one person's page. Success: 200 { "data": PublicStaffProfile }.

```
PublicStaffProfileSummary { id, slug, name, photo: PublicPhoto | null, links: Link[] }
PublicStaffProfile { id, slug, name, bio, email, emailText, photo: PublicPhoto | null, links: Link[],
                     portfolio: [{ src, width, height, altText, caption,
                                   thumbnail: CroppedImage | null, mobile: CroppedImage | null }],
                     createdAt, updatedAt }
PublicPhoto  { src, width, height, altText }
Link         { text, url }
CroppedImage { src, width, height }
```

- Only the name is always there. bio, email, emailText and photo are null when empty (emailText only when there is no email), and links and portfolio are []. Render each part only when it has one: a profile may have a bio, a photo and 20 portfolio images, or only a name.
- The list is in the order the site owner set, and has every published profile at once: a website has at most 15, so it is never paged. It has no bio, email or portfolio, so the team page stays light.
- photo is the main photo already cropped to the website's frame, square (1:1) or portrait (4:5), with the crop's own width and height for next/image, so every photo in the lineup is the same shape. The frame is set once, when Staff Profiles is added, and never changes.
- bio is plain text with no formatting markup; render it with white-space: pre-line.
- email is meant to be shown: render it as a mailto: link whose words are emailText. emailText is already resolved: the site owner's own words ("Email me"), or "Contact me" when they left it blank, and null only when there is no email.
- links are at most 4, each with its own text and an https:// URL (social profiles, a booking page, a personal website). Open them with rel="noopener noreferrer".
- portfolio has at most 20 images, in the site owner's order, shaped like a gallery's images (`galleries.md`): thumbnail and mobile crops, each null when not made, and consistent across the portfolio.
- The slug is made from the name when the profile is created (`Jess Rivera` → `jess-rivera`, `jess-rivera-2` on a clash) and never changes, even when the name is edited, so a link to a person's page never breaks. Link each person's page by their slug: /team/jess-rivera.
- Image ids are never returned.

Errors:

- The list is [] while Staff Profiles isn't live, is turned off or is removed, and when no profile is published.
- 404 "Staff profile not found." for one profile that is a draft, deleted, another website's, or while Staff Profiles isn't live and on.
- 401, 429 and 500 as in `client-website.md` → The API this website calls.

src/app/_lib/getStaffProfiles.js:

```js
// This website's published staff profiles from the Headless CMS, in the site owner's order, for
// the team page. Server Components only.
import { cmsFetch } from "./cmsFetch";

export function getStaffProfiles() {
  return cmsFetch("/api/public/staffProfiles", {
    tag: "staffProfiles",
    empty: [],
  });
}
```

src/app/_lib/getStaffProfile.js:

```js
// One of this website's published staff profiles from the Headless CMS, by its slug, or null when
// there is none. Server Components only.
import { cmsFetch } from "./cmsFetch";

export function getStaffProfile(slug) {
  return cmsFetch(`/api/public/staffProfiles/${slug}`, {
    tag: "staffProfiles",
    empty: null,
    notFound: null,
  });
}
```

- Both have their own tag (staffProfiles) beside the shared cms tag, and next.revalidate 3600 like every CMS fetch.
- A person's page builds its paths from the list (generateStaticParams over getStaffProfiles(), returning each slug), and calls notFound() from next/navigation when getStaffProfile() returns null, so a wrong or unpublished slug shows the site's 404 page. 401, 429 and 500 still throw, so the last good page stays up.

## Images

The main photo is always a cropped URL, so a site that shows staff profiles needs the two crop remotePatterns entries in `galleries.md` → Images (one more path segment than a stored src), beside the three in `client-website.md` → Images. A site that already shows gallery crops has them.

- Render the photo and each portfolio image with next/image, styled max-width: 100%; height: auto. Use a portfolio image's thumbnail or mobile crop where the site's design calls for it, and the full image when the crop is null.

## Revalidation

The revalidate route in `client-website.md` needs no change: it expires the cms tag whatever the call names. For staff profiles the CMS calls it with { "websiteId": "...", "staffProfileId": "..." } after a profile's create, edit, draft or publish, delete or restore, and when its go-live date passes, and with { "websiteId": "...", "ability": "staffProfiles" } when several profiles are created at once, when the site owner reorders the team, and when Staff Profiles is set live, turned on or off, removed or restored.

## Testing

Beside `client-website.md` → Testing: publish two profiles in the CMS dashboard, one with only a name and one with every part, and check that the team page lists both in the dashboard's order and each person's page shows what it has and nothing for what it hasn't. Reordering the team, editing a name (the page's address stays), drafting, publishing and deleting a profile each show on the live site within moments. A wrong slug and a draft profile each show the site's 404 page.

## Done when

- getStaffProfiles() and getStaffProfile(slug) fetch through cmsFetch() with the staffProfiles tag; the list returns [] and one profile null when the API URL is unset, and the person's page calls notFound() on null
- The team page renders the profiles in order, and a person's page renders only the parts the profile has: photo, bio with its line breaks, email as a mailto: link with emailText as its words, links and portfolio
- Images load only from this website's folders (the two crop entries added)
- npm test passes: getStaffProfiles() and getStaffProfile() are tested
- The team page and every person's page build as static
- The CMS operator's live test passes for the team page and a person's page
