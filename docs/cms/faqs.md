# FAQs

How a client website shows its frequently asked questions: one FAQ section listing each question with its answer. It builds on `client-website.md` in this folder: FAQs are fetched through its cmsFetch() (Fetching CMS data), and its revalidate route refreshes them. Answers are rendered with FormattedText from `posts.md` → Paragraph formatting.

A site shows FAQs only once the site owner has added FAQs, said where on the site they should go, and Rich has wired the FAQ section and set the ability live. Nothing below is built until then: getFaqs.js, and FormattedText if the site doesn't show posts, are added when the site first shows FAQs. `docs/site.md` says whether this site shows FAQs, and where.

## The FAQ route

One route, with the header from `client-website.md` → The API this website calls, server side only.

GET {HEADLESS_CMS_API_URL}/api/public/faqs is the FAQ section. Success: 200 { "data": PublicFaq[] }.

```
PublicFaq { id, question, answer }
```

- question and answer are always there.
- question is plain text with no formatting markup. Style it as the site's design calls for (a heading, a button that opens the answer).
- answer may hold paragraph formatting: bold, italic, links and bulleted lists. Render it as `<FormattedText text={faq.answer} />`, exactly as a post paragraph (`posts.md` → Paragraph formatting), with no `<p>` around it.
- The list is in the order the site owner set, and has every published FAQ at once: a website has at most 25, so it is never paged.
- FAQs have no images, no slug and no page of their own. Use id as the React key, and for an anchor on the page if the design needs one.

Errors:

- The list is [] while FAQs isn't live, is turned off or is removed, and when no FAQ is published. Hide the section when it is empty.
- 401, 429 and 500 as in `client-website.md` → The API this website calls.

src/app/_lib/getFaqs.js:

```js
// This website's published FAQs from the Headless CMS, in the site owner's order, for the FAQ
// section. Server Components only.
import { cmsFetch } from "./cmsFetch";

export function getFaqs() {
  return cmsFetch("/api/public/faqs", {
    tag: "faqs",
    empty: [],
  });
}
```

- It has its own tag (faqs) beside the shared cms tag, and next.revalidate 3600 like every CMS fetch.

## Revalidation

The revalidate route in `client-website.md` needs no change: it expires the cms tag whatever the call names. For FAQs the CMS calls it with { "websiteId": "...", "faqId": "..." } after an FAQ's create, edit, draft or publish, delete or restore, and with { "websiteId": "...", "ability": "faqs" } when several FAQs are created at once, when the site owner reorders the FAQs, and when FAQs is set live, turned on or off, removed or restored.

## Testing

Beside `client-website.md` → Testing: publish three FAQs in the CMS dashboard, one whose answer has bold text, a link and a bulleted list, and check that the FAQ section lists them in the dashboard's order with the answer's formatting. Reordering, editing, drafting, publishing and deleting an FAQ each show on the live site within moments, and the section hides when no FAQ is published.

## Done when

- getFaqs() fetches through cmsFetch() with the faqs tag, and returns [] when the API URL is unset
- The FAQ section renders the FAQs in order, each answer through FormattedText, and is hidden when the list is empty
- npm test passes: getFaqs() is tested, and FormattedText is (`posts.md` → Done when)
- The page with the FAQ section builds as static
- The CMS operator's live test passes for the FAQ section
