# ArbCatch: Deploy Runbook (Cloudflare Pages)

The site is a static bundle: no build step, no framework. Everything below is a
manual step you do yourself. Estimated total time: about an hour, most of it
waiting on DNS.

## 1. Connect the repo and deploy

1. Create a GitHub repository (private is fine) and push this repo to it:
   ```
   git remote add origin git@github.com:YOUR-USER/arbcatch-website.git
   git push -u origin main
   ```
2. In the Cloudflare dashboard: Workers and Pages, then "Create", then "Pages",
   then "Connect to Git". Pick the repo.
3. Build settings:
   - Framework preset: None
   - Build command: (leave empty)
   - Build output directory: `/`
4. Deploy. You get a `*.pages.dev` URL. Check the page loads, the clock ticks,
   and the captures panel rotates before going further.

Notes baked into the repo: `_headers` sets long-lived caching for fonts and
basic security headers. `404.html` is picked up automatically by Pages for
missing routes.

## 2. Attach arbcatch.ai

1. Add the `arbcatch.ai` zone to Cloudflare if it is not there yet, and point
   the domain's nameservers at Cloudflare (at your registrar).
2. In the Pages project: "Custom domains", then "Set up a custom domain",
   enter `arbcatch.ai`. Cloudflare creates the DNS record for you.
3. Also add `www.arbcatch.ai` as a second custom domain so www resolves, or
   create a redirect rule from `www.arbcatch.ai/*` to `https://arbcatch.ai/$1`
   (301) under Rules. The canonical URL everywhere on the site is
   `https://arbcatch.ai/`, so prefer the redirect.

## 3. 301 redirect arbcatch.com to arbcatch.ai

Pick one:

- If arbcatch.com is on Cloudflare: add the `arbcatch.com` zone, create a
  proxied DNS record (A `192.0.2.1` or AAAA `100::` placeholder is fine since
  the rule intercepts it), then Rules, then "Redirect Rules": match
  `arbcatch.com/*` and `www.arbcatch.com/*`, redirect to
  `https://arbcatch.ai/$1`, status 301, preserve query string.
- If arbcatch.com stays at the registrar: use the registrar's domain
  forwarding feature, set it to permanent (301), destination
  `https://arbcatch.ai`.

Verify with: `curl -sI http://arbcatch.com | grep -i location`

## 4. Paste the real FORM_ENDPOINT (MailerLite)

1. Sign in at mailerlite.com.
2. Subscribers, then "Groups": create a group named `Waitlist`.
3. Forms, then "Embedded forms", then "Create embedded form". Name it
   `ArbCatch waitlist`, select the `Waitlist` group.
4. On the form's overview page, open the HTML embed snippet and copy the URL
   from the `<form action="...">` attribute. It looks like:
   `https://assets.mailerlite.com/jsonp/ACCOUNT_ID/forms/FORM_ID/subscribe`
5. Edit `app.js`: replace `[PASTE ENDPOINT FROM EMAIL PLATFORM]` with that
   URL. Keep the quotes.
6. In the form's settings, decide on double opt-in. Off means one less email
   between the visitor and the list, which matches the site's promise of
   "one email when your seat opens". On improves deliverability. Your call.
7. Commit and push. Pages redeploys on push.

While the placeholder is in place both forms render disabled on purpose, with
a console warning, so an unset endpoint can never fail silently.

The code already posts MailerLite's expected field name `fields[email]`
(see `FORM_EMAIL_FIELD` at the top of `app.js`), so no other change is
needed. If you ever switch platforms, update that constant to the new
field name.

## 5. Set up the hello@arbcatch.ai mailbox

1. Create the mailbox on your mail provider (Cloudflare Email Routing works if
   you only need receiving; use a real mailbox provider if you want to send
   support replies from it).
2. In MailerLite: Account settings (profile icon), then "Domains", then
   "Add domain": enter `hello@arbcatch.ai` and verify it from the mailbox.
   Set it as the default sending address and reply-to for waitlist emails.
3. On the same Domains page, run domain authentication: MailerLite hands you
   DKIM, SPF, and a return-path CNAME. Add them in Cloudflare DNS for
   `arbcatch.ai` exactly as given (set them to DNS only, not proxied). Wait
   for MailerLite to show the domain as authenticated before sending
   anything.
4. Add a DMARC record once SPF and DKIM verify, for example:
   `_dmarc.arbcatch.ai TXT "v=DMARC1; p=quarantine; rua=mailto:hello@arbcatch.ai"`

## 6. Smoke-test checklist

- [ ] Submit a real email through the hero form on the live site; confirm it
      lands in the email platform's audience/list.
- [ ] Submit through the final CTA form too; confirm the success line reads
      `YOU'RE IN LINE. ONE EMAIL WHEN YOUR SEAT OPENS.`
- [ ] Send yourself the confirmation or a test campaign from the platform and
      check it arrives from hello@arbcatch.ai without a spam flag.
- [ ] Validate the OG card: paste `https://arbcatch.ai/` into
      https://www.opengraph.xyz/ (or X's card validator) and confirm the
      Recent Captures image renders at 1200x630.
- [ ] Load the site on a real phone: no horizontal scroll, clock ticking,
      captures rotating, calculator responding, both forms working.
- [ ] Check `https://arbcatch.ai/robots.txt` and `/sitemap.xml` resolve.
- [ ] Confirm Plausible is receiving pageviews for `arbcatch.ai` (create the
      site in your Plausible account with that exact domain first).

## Before real launch

- The three pages in `/legal` are placeholder drafts. They must be reviewed by
  an attorney before launch. Each file carries a pending-review comment at the
  top; remove those only when counsel signs off.
- Venue icons in `/assets` are pulled favicons. Replace with licensed brand
  SVGs before launch (noted in the design handoff).
- The terminal screenshot should be retaken from the product when the UI
  changes; keep serving an optimized copy (max 1800px wide, under 250KB).
