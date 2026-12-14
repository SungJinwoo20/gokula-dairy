# Gokula Fresh Dairy: milk delivery and billing app

**Live app:** https://gokula-morning-milk-circle.lovable.app
**Built by:** Nishant Mahantesh Nagaral | Digital Innovators Summer AI Internship 2027, Sprint Brief 2

## 1. The client problem
Gokula Fresh Dairy (Vijayanagar, Mysuru) delivers milk to 180 households at Rs 56 per litre. Delivery is tracked in a paper notebook. Pause requests arrive by call or WhatsApp and get missed. At month end the owner spends 2 full days on bills, and about 12 households a month dispute them, mostly for paused days that were still charged.

## 2. What I built
A web app (Lovable + Supabase) with three screens:
- **Household** (`/household`): pause and resume deliveries, see the running bill and paused days that are not charged.
- **Delivery staff** (`/staff`): phone-friendly list; tap Delivered or Missed. Paused households are locked.
- **Owner** (`/owner`): monthly bill for every household, totals, CSV download, printable day-by-day statement.

Awkward cases handled: pause cannot start today or in the past; no overlapping pauses; resume of an active pause; a delivery cannot be ticked on a paused day (blocked in the database too, not only in the screen); litres are saved on each delivery so a later change in daily litres never alters old bills.

## 3. Before and after (with working)
Assumptions (mine, please check): owner's time is worth Rs 1,000 per 8-hour day (Rs 125 per hour); billing after the app needs about 2 hours of review; 10 of the 12 monthly disputes are paused-day disputes and disappear, 2 remain; a paused-day dispute is on average 3 days x 1 litre = 3 x 56 = Rs 168 and takes 30 minutes to settle.

| Measure | Today | With app | Working |
|---|---|---|---|
| Billing time per month | 2 days = 16 h | 2 h | bill is calculated from ticked deliveries; owner only reviews |
| Time saved on billing | | 14 h | 16 - 2 |
| Disputes per month | 12 | 2 | 12 - 10 paused-day disputes removed |
| Dispute time saved | | 5 h | 10 x 0.5 h |
| Total time saved | | 19 h/month | 14 + 5 |
| Value of time saved | | Rs 2,375/month | 19 h x Rs 125 |
| Per year | | Rs 28,500 | 2,375 x 12 |
| Wrong charges prevented | | Rs 1,680/month (Rs 20,160/year) | 10 x Rs 168 |

**Proof from the sample data (December 2026, 31 days, Rs 56/litre):**
Total daily litres = 1 + 0.5 + 2 + 1 + 1.5 + 0.5 + 1 + 2 = 9.5.
Without pauses: 9.5 x 31 x 56 = Rs 16,492.
Khan paused 5-9 Dec: 5 x 1 x 56 = Rs 280 not charged. Reddy paused 20-22 Dec: 3 x 2 x 56 = Rs 336 not charged.
Correct month total = 16,492 - 280 - 336 = **Rs 15,876**. The old notebook method would have billed these Rs 616 by mistake, which is exactly the dispute pattern.

| Household | Litres/day | Billed days | Bill (Rs) |
|---|---|---|---|
| Sharma | 1 | 31 | 1,736 |
| Rao | 0.5 | 31 | 868 |
| Iyer | 2 | 31 | 3,472 |
| Khan | 1 | 26 | 1,456 |
| Gowda | 1.5 | 31 | 2,604 |
| Thomas | 0.5 | 31 | 868 |
| Bhat | 1 | 31 | 1,736 |
| Reddy | 2 | 28 | 3,136 |
| **Total** | 9.5 | | **15,876** |

The seed data has deliveries ticked for 1-11 Dec, so the Owner page shows Rs 5,572 billed so far (Khan Rs 336 for 6 delivered days), which matches the same method: 11 days x 9.5 L x Rs 56 = Rs 5,852, minus Khan's 5 paused days (Rs 280) = Rs 5,572.

## 4. How to use
1. Open the live link. Pick **Household**, choose "Khan" and see the paused 5-9 Dec days not charged. Try pausing a new range.
2. Open **Delivery Staff** on a phone, tap Delivered for a few households, then Undo. A household that is paused today shows a grey Paused badge and is locked.
3. Open **Owner** to see every household's bill, download the CSV, open a statement.

## 5. Tech and AI tools used
Lovable (app generation), Supabase (Postgres database, view for bills, trigger for paused days), Claude (planning, SQL, prompts, README draft). All free tiers. Code was reviewed and tested by me.

## 6. Limits (next steps)
Demo has no login (a dropdown stands in), 8 sample households instead of 180, and no WhatsApp sending. Next: phone-number login, WhatsApp bill link, UPI payment status.

## Files
`README.md`, `pitch.pdf`, `01_supabase_schema_and_seed.sql`, `/src` (app code)
