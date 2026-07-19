# ArbCatch: Deploy Runbook (GitHub Pages)

The site is a static bundle: no build step, no framework. Deployed on GitHub
Pages (chosen over Cloudflare Pages at deploy time: it works with the accounts
already in hand). Steps 1 to 3 are DONE and recorded here for reference;
steps 4 to 6 note what remains.

Note: GitHub Pages ignores the `_headers` file (that is a Cloudflare/Netlify
convention). It stays in the repo in case of a future host move. `.nojekyll`
keeps GitHub from running Jekyll on the files.

## 1. Repo and hosting: DONE

- Repo: https://github.com/vincentmknguyen/arbcatch-website (public, `main`)
- GitHub Pages serves the repo root of `main` (legacy build, no workflow).
- Every push to `main` redeploys automatically.

## 2. arbcatch.ai DNS at Porkbun: DONE

Records on `arbcatch.ai` (Zoho mail records untouched):

- A `arbcatch.ai` to 185.199.108.153, 185.199.109.153, 185.199.110.153,
  185.199.111.153 (GitHub Pages)
- CNAME `www.arbcatch.ai` to `vincentmknguyen.github.io`
- Custom domain `arbcatch.ai` set on the Pages project; HTTPS enforced once
  the certificate issued. `www` 301s to the apex.

## 3. 301 redirect arbcatch.com to arbcatch.ai: DONE

Porkbun URL forwarding on `arbcatch.com`: destination `https://arbcatch.ai`,
type permanent (301), include path, wildcard on. The previous l.ink forward
was replaced.

Verify with: `curl -sI http://arbcatch.com | grep -i location`

## 4. FORM_ENDPOINT (MailerLite): DONE

`app.js` posts to the live MailerLite embedded-form endpoint with the
`fields[email]` field name plus MailerLite's form markers. Remaining choices
in MailerLite itself:

- Confirm the form is attached to the intended group (Waitlist).
- Decide on double opt-in in the form's settings. Off means one less email
  between the visitor and the list, which matches the site's promise of
  "one email when your seat opens". On improves deliverability.

If you ever switch platforms, update FORM_ENDPOINT and FORM_EMAIL_FIELD at
the top of `app.js`.

## 5. Set up the hello@arbcatch.ai mailbox

Zoho mail is already set up on arbcatch.ai (MX, SPF, and DKIM records exist
at Porkbun). Remaining:

1. Create the `hello@` address in Zoho if it does not exist yet (Zoho admin,
   Users or Groups).
2. In MailerLite: Account settings (profile icon), then "Domains", then
   "Add domain": enter `hello@arbcatch.ai` and verify it from the mailbox.
   Set it as the default sending address and reply-to for waitlist emails.
3. On the same Domains page, run domain authentication: MailerLite hands you
   DKIM and return-path records. Add them in Porkbun DNS for `arbcatch.ai`
   exactly as given, alongside the existing Zoho records. Wait for
   MailerLite to show the domain as authenticated before sending anything.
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
