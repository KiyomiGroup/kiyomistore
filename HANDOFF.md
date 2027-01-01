# Handoff: kiyomistore.com event ticketing platform (1 January 2027)

## In this zip
- `upload/` — every website file that is new or changed since the original repo. Upload the CONTENTS of this folder to the GitHub repo root, keeping folders. Unchanged files (CNAME, favicons) are not included and must stay. Nothing outside `upload/` goes on GitHub.
- `supabase/paystack-init.ts` — replaces the code of the `paystack-init` edge function.
- `supabase/lock-orders.sql` — removes public access to the orders table.
- `original-art/` — the owner's bus pictures, city picture and logo, unedited.

## How the owner works
- Supabase SQL editor and dashboard function deploys only. No terminal, curl or browser-console steps.
- Leave out optional steps. Work step by step; do not build ahead of what was asked.

## Business
StreetTasker Entertainment is the owner's entertainment business (one artist, three dancers). It signs creatives, gets them shows, hosts and helps plan events, and provides party performances. Its own company website is a separate, later project. kiyomistore.com is for promoting events and selling tickets, for StreetTasker and outside organisers.

## What is built
- `/` — night ride intro, then a "tickets coming soon" page linking to the store.
- `/wlk` — the WLK weight loss store. Old checkout/delivery/success links forward to it.
- Intro: `upload/index.html`, `upload/assets/intro.css`, `intro.js`, `bus.webp`, `door.webp`, `city.webp`, `logo.webp`.
  The bus flies in over 3 seconds with its door closed and hovers. Boarding is enabled once it lands. A tap slides the door back, then zooms through the doorway to the page. Shows once per browser session. No sound.
  The sign at the top reads NEXT STOP / StreetTasker logo (recoloured yellow) / ENTERTAINMENT.
  The seats behind the door come from the first (open-door) bus picture. A new bus picture means new door coordinates.
  When changing intro files, raise the `?v=` number in `index.html`.
- The background is portrait (852x1846). Wide screens crop the skyline; a landscape version would fix that.
- Supabase project `kulibehbzfsexgigvdyd`. `paystack-init` sets store prices on the server and verifies payments.

## Deployment status
| Step | Status |
|---|---|
| Add `customer_email` column to `orders` | Done |
| 1. Upload `upload/` contents to GitHub | Not confirmed |
| 2. Deploy `paystack-init` | Not confirmed |
| 3. Run `lock-orders.sql` (only after 1 and 2) | Not confirmed |

Card checkout may fail between steps 1 and 2, so do them in one sitting. No Paystack webhook yet: a payer who never returns stays "pending". Check older "paid" orders against Paystack.

## Agreed ticketing rules
- Buyers pay a 5% service charge on top of the ticket price.
- Posting an event and tickets is free.
- A ₦5,000 payment is needed to post a ticket of over ₦100,000.
- Organisers get money as tickets sell, into the bank account of the event creator (suggested: Paystack subaccounts).
- Each event has its own themed page with flyers and an optional YouTube preview link.
- Admin dashboard is built alongside.

## First event: The Love Picnic
- Friday 5 February 2027, hosted by StreetTasker Entertainment. Matchmaking picnic.
- Wand colour shows status: single, taken, just friends, couple. Single men and single women differ.
- Couples get a couple mat; singles get a single mat, which an opposite-gender pair of singles can share.
- Picnic pack (food and snacks for two) with cards of things to learn about your partner for the games.
- Single ticket ₦15,000 (pick wand colour, then checkout). Couple ticket ₦30,000 (colour assigned, then checkout).
- Event page theme: love and matchmaking.

## Proposed stages (not yet confirmed)
1. Organiser sign-up, bank account setup, event posting, admin approval.
2. Event pages, ticket checkout with the 5% charge, webhook payment confirmation.
3. Ticket codes and door check-in.

## Open questions
- Who pays Paystack's fee? Suggested: organiser.
- Is the ₦5,000 charged when one ticket costs over ₦100,000, once per event?
- Must admin approve events before sale? Suggested: yes.
- Site brand name: Kiyomistore or StreetTasker Entertainment? (Intro says StreetTasker Entertainment; page title says Kiyomistore.)
- Admin dashboard contents.
- Love Picnic: venue, times, wand colours, mat/ticket for "taken" and "just friends", ticket limits, minimum age.
