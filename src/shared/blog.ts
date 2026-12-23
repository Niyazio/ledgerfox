/**
 * Blog articles (public, for search engines and readers). Written in a small Markdown subset that mdToHtml turns
 * into HTML: "## " and "### " headings, "- " bullets, "1. " numbered lists, "| a | b |" tables, **bold**, and
 * [text](/link) links. The build writes each article as its own HTML page (vite.config.ts); the app shows the same
 * HTML at /blog and /blog/<slug>.
 *
 * GST rules change: keep each article's `updated` date honest, and say "check the GST portal" for dates and limits.
 */
export interface Post {
  slug: string;
  title: string;
  /** Under 160 characters: the search result snippet. */
  description: string;
  published: string;
  updated: string;
  keywords: string[];
  body: string;
}

export const POSTS: Post[] = [
  {
    slug: "how-to-make-a-gst-invoice",
    title: "How to Make a GST Invoice: Format, Mandatory Fields and Rules",
    description: "Everything a GST tax invoice must show in India: GSTIN, invoice number, HSN or SAC, place of supply, tax rates and more, with time limits and a checklist.",
    published: "2026-12-23", updated: "2026-12-23",
    keywords: ["GST invoice", "tax invoice format", "GST invoice mandatory fields", "Rule 46 CGST"],
    body: `
A GST tax invoice is the document a registered business issues when it sells goods or services. It is what your customer uses to claim input tax credit, so a missing detail can cost them money and cost you the customer. The required details are listed in **Rule 46 of the CGST Rules**.

## What a GST invoice must show

1. **Your name, address and GSTIN** (the 15-character GST number).
2. **An invoice number**: consecutive, unique for the financial year, up to 16 characters. Letters, numbers, "-" and "/" are allowed, for example INV/26-27/0042.
3. **The invoice date**.
4. **The customer's name and address**, and their **GSTIN** if they are registered.
5. **HSN code** for goods or **SAC code** for services (see the HSN section below).
6. **Description of the goods or services**, with **quantity and unit** for goods.
7. **Total value** and **taxable value** after any discount.
8. **Tax rate and amount** for each tax: CGST and SGST (or UTGST) for a sale inside your state, IGST for a sale to another state, plus cess if it applies.
9. **Place of supply**, with the state name, when you sell to another state.
10. **Delivery address**, if it is different from the place of supply.
11. **Whether tax is payable on reverse charge**.
12. **Your signature or digital signature**, or that of an authorised person.

## How many HSN digits?

- Businesses with an aggregate turnover **up to ₹5 crore** in the previous year: **4-digit** HSN on invoices to registered customers (B2B).
- Turnover **above ₹5 crore**: **6-digit** HSN on all invoices.

Services use SAC codes, which start with 99.

## When to issue the invoice

- **Goods**: on or before the time the goods are removed or delivered.
- **Services**: within **30 days** of supplying the service (45 days for banks and insurance companies).

## Copies

For goods, make three copies: the **original for the recipient**, the **duplicate for the transporter** and the **triplicate for yourself**. For services, two copies: original for the recipient and duplicate for yourself.

## Other documents you may need instead

| Situation | Document |
| --- | --- |
| You are under the composition scheme | Bill of supply (no GST charged) |
| You sell only exempt goods or services | Bill of supply |
| You receive an advance | Receipt voucher |
| The customer returns goods or you give a discount after the invoice | Credit note |
| You charged too little | Debit note |
| Goods move without a sale (job work, approval) | Delivery challan |

## Common mistakes

- Using the **wrong tax type**: IGST on a sale inside the state, or CGST + SGST on an inter-state sale. The place of supply decides, not where the customer's head office is.
- Typing the **customer's GSTIN wrongly**, so they cannot see the invoice in their GSTR-2B and cannot claim credit.
- **Gaps or repeats** in invoice numbers.
- Forgetting the **place of supply** on inter-state invoices.

## Making GST invoices in Foxlator

[Foxlator](/) fills most of these fields for you: your GSTIN and address from the company settings, consecutive invoice numbers for each financial year, the HSN or SAC and tax rate from each product, and CGST + SGST or IGST worked out from the customer's state. You can print the invoice, save it as PDF or share a link with the customer.

*This article is general information, not tax advice. Rules and limits change: check the GST portal (gst.gov.in) or ask your accountant.*
`,
  },
  {
    slug: "cgst-sgst-igst-explained",
    title: "CGST, SGST and IGST Explained with Examples",
    description: "When to charge CGST and SGST, when to charge IGST, how place of supply decides it, and how input tax credit is set off, with simple worked examples.",
    published: "2026-12-23", updated: "2026-12-23",
    keywords: ["CGST SGST IGST", "difference between CGST SGST IGST", "place of supply", "UTGST"],
    body: `
Every GST invoice in India charges either **CGST and SGST together** or **IGST alone**. Which one depends on a single question: is the sale inside one state, or from one state to another?

## The three taxes

- **CGST** (Central GST): goes to the central government.
- **SGST** (State GST): goes to the state government. In union territories without a legislature (such as Chandigarh or Ladakh) it is called **UTGST**.
- **IGST** (Integrated GST): charged on sales between states and on imports. It goes to the centre, which shares it with the state where the goods or services are used.

## Inside the state: CGST + SGST

When your business and the **place of supply** are in the same state, charge CGST and SGST, each at half the GST rate.

**Example:** a shop in Bengaluru sells a printer worth ₹10,000 at 18% GST to a customer in Mysuru (both in Karnataka).

| | Amount |
| --- | --- |
| Taxable value | ₹10,000 |
| CGST 9% | ₹900 |
| SGST 9% | ₹900 |
| Invoice total | ₹11,800 |

## Between states: IGST

When the place of supply is in another state, charge the full rate as IGST.

**Example:** the same Bengaluru shop sells the printer to a customer in Chennai (Tamil Nadu).

| | Amount |
| --- | --- |
| Taxable value | ₹10,000 |
| IGST 18% | ₹1,800 |
| Invoice total | ₹11,800 |

The customer pays the same total either way. Only the split between governments changes.

## What decides the place of supply?

- **Goods that are moved**: usually where the movement ends, that is, where the goods are delivered.
- **Goods sold over the counter**: the shop's location.
- **Most services to a registered business**: the customer's registered location.
- **Most services to an unregistered customer**: the customer's address if you have it, otherwise your location.

Special rules apply to some services, such as events, transport and property. When in doubt, ask your accountant.

## How input tax credit is used

GST you pay on purchases (input tax credit) is set off against GST you collect, in this order:

1. **IGST credit** is used first: against IGST, then against CGST and SGST in any order.
2. **CGST credit** is used against CGST, then IGST.
3. **SGST credit** is used against SGST, then IGST.

**CGST credit can never pay SGST, and SGST credit can never pay CGST.**

## Mistakes to avoid

- Charging CGST + SGST on a sale delivered to another state. The customer cannot use the credit, and you may have to pay the right tax again and claim a refund of the wrong one.
- Deciding by the customer's **billing address** when the goods are **delivered** to a different state.

## How Foxlator handles it

In [Foxlator](/), each customer has a state, and an invoice can have its own place of supply. Foxlator compares the place of supply with your company's state and charges CGST + SGST or IGST automatically. The GST reports keep each tax separate, ready for your returns.

*This article is general information, not tax advice. Check the GST portal (gst.gov.in) or ask your accountant for your case.*
`,
  },
  {
    slug: "gstr-1-vs-gstr-3b",
    title: "GSTR-1 vs GSTR-3B: What They Are, Due Dates and How to File",
    description: "The difference between GSTR-1 and GSTR-3B, monthly and quarterly (QRMP) due dates, late fees and interest, and the order to file them in.",
    published: "2026-12-23", updated: "2026-12-23",
    keywords: ["GSTR-1", "GSTR-3B", "GSTR-1 vs GSTR-3B", "GST return due date", "QRMP"],
    body: `
Most regular GST taxpayers file two returns: **GSTR-1** and **GSTR-3B**. They are easy to confuse. In short: **GSTR-1 lists your sales; GSTR-3B is where you pay the tax.**

## GSTR-1: your sales, invoice by invoice

GSTR-1 is a statement of **outward supplies**. It contains:

- **B2B invoices**, each with the customer's GSTIN. These flow into your customers' GSTR-2B, which is how they get their input tax credit.
- **B2C sales**: large inter-state invoices one by one, smaller ones as state-wise totals.
- **Credit and debit notes**, exports, an **HSN-wise summary** and a **document summary** (the invoice number ranges you used).

## GSTR-3B: the summary return where you pay

GSTR-3B is a **summary** of the month or quarter:

- total sales and the tax on them;
- input tax credit claimed (taken from your GSTR-2B);
- tax payable, paid from your credit and in cash.

Your liability is auto-filled from your GSTR-1, so **file GSTR-1 first**.

## Due dates

| Return | Monthly filers | Quarterly filers (QRMP) |
| --- | --- | --- |
| GSTR-1 | 11th of the next month | 13th of the month after the quarter |
| IFF (optional B2B invoices) | not applicable | 13th, for the first two months of a quarter |
| Tax payment | with GSTR-3B | by the 25th, for the first two months (form PMT-06) |
| GSTR-3B | 20th of the next month | 22nd or 24th after the quarter, by state |

**QRMP** (Quarterly Return Monthly Payment) is open to businesses with an aggregate turnover **up to ₹5 crore**. The government sometimes extends due dates, so check the GST portal each month.

## Late fees and interest

- **Late fee** for each day of delay, per return. It is lower for nil returns and is capped based on turnover.
- **Interest at 18% a year** on tax paid late, on the part paid in cash.
- You cannot file GSTR-1 for a period if GSTR-3B for the earlier period is still pending, so one missed return blocks the next.

## A simple monthly routine

1. Record every sale with a proper GST invoice during the month.
2. In the first days of the next month, check your sales list: customer GSTINs, tax types, credit notes.
3. File **GSTR-1** by the due date.
4. When **GSTR-2B** is ready (around the 14th), match it with your purchase bills and keep only the credit you are allowed.
5. File **GSTR-3B** and pay the balance by the due date.

## Preparing returns with Foxlator

[Foxlator](/) prepares both returns from your invoices and bills:

- **GSTR-1**: review B2B, B2C, credit notes and the HSN summary on screen, then download a **JSON file for the GST offline tool**, which checks it before you upload it on the portal.
- **GSTR-3B**: the figures for each table, ready to enter on the portal.

Filing itself is done on the GST portal; Foxlator does not send anything to it.

*This article is general information, not tax advice. Due dates, fees and limits change: always check gst.gov.in or ask your accountant.*
`,
  },
  {
    slug: "input-tax-credit-itc-guide",
    title: "Input Tax Credit Under GST: Conditions, Time Limit and Blocked Credits",
    description: "Who can claim input tax credit under GST, the four conditions, the GSTR-2B match, the 180-day payment rule, the time limit and the credits you cannot claim.",
    published: "2026-12-23", updated: "2026-12-23",
    keywords: ["input tax credit", "ITC under GST", "GSTR-2B", "blocked credit section 17(5)"],
    body: `
**Input tax credit (ITC)** lets a registered business reduce the GST it pays by the GST it has already paid on its business purchases. If you collect ₹18,000 GST on sales and paid ₹12,000 GST on purchases, you pay only ₹6,000 in cash. Claiming every rupee you are allowed, and nothing you are not, is the biggest saving in GST.

## The four conditions (Section 16)

You can claim ITC only when **all** of these are true:

1. You **have a tax invoice** or debit note from a registered supplier.
2. You have **received** the goods or services.
3. The supplier has **reported the invoice** in their GSTR-1, so it shows in your **GSTR-2B**, and has paid the tax.
4. You have **filed your own return** (GSTR-3B).

The goods or services must also be used for your **business**, not personal use.

## Match with GSTR-2B every month

GSTR-2B is a statement the portal prepares for you each month, listing the invoices your suppliers reported. Claim credit **only for invoices in GSTR-2B**. If a supplier's invoice is missing, ask them to file it; you can claim it in the month it appears.

## Pay your supplier within 180 days

If you do not pay a supplier within **180 days of the invoice date**, you must **reverse the credit** and pay interest. You can claim it again once you pay.

## Time limit

ITC for an invoice must be claimed by **30 November of the next financial year**, or the date you file the annual return, whichever is earlier. For an invoice dated in 2026-27, that is 30 November 2027 at the latest.

## Credits you cannot claim (Section 17(5))

Some purchases never give credit, even for a business. The common ones:

- **Motor vehicles** for carrying people with 13 seats or fewer, and their repairs and insurance, unless you sell such vehicles, carry passengers or train drivers as a business.
- **Food and drinks, outdoor catering, beauty treatment, health services, cosmetic surgery**, unless you provide the same service or the law requires you to give it to employees.
- **Club, health and fitness memberships**.
- **Travel benefits** for employees on holiday, such as leave travel.
- **Works contracts and goods or services for building immovable property** on your own account (other than plant and machinery).
- **Goods lost, stolen, destroyed, written off or given as free samples or gifts**.
- **Tax paid under the composition scheme**, and anything for **personal use**.

## Keep the paper trail

For every claim keep the **invoice**, **proof of receipt** (delivery challan, GRN or a signed copy), **proof of payment** and the **GSTR-2B** of that month.

## How Foxlator helps

[Foxlator](/) records the GST on every supplier bill as input tax in your books, keeps CGST, SGST and IGST separate, shows unpaid bills by age so you can see the 180-day limit coming, and puts the credit figures into the GSTR-3B summary.

*This article is general information, not tax advice. Check gst.gov.in or ask your accountant for your case.*
`,
  },
  {
    slug: "hsn-and-sac-codes-guide",
    title: "HSN and SAC Codes in GST: How to Find the Right Code",
    description: "What HSN and SAC codes are, how many digits you need on invoices and returns, how to find the right code and what happens if you use the wrong one.",
    published: "2026-12-23", updated: "2026-12-23",
    keywords: ["HSN code", "SAC code", "HSN code for GST", "how many digits HSN"],
    body: `
Every item on a GST invoice needs a code: **HSN** for goods and **SAC** for services. The code tells the tax department what you sold, and it usually decides the GST rate.

## HSN: codes for goods

**HSN** (Harmonized System of Nomenclature) is an international system for classifying goods, used in more than 200 countries. Codes go from broad to specific:

| Digits | Level | Example |
| --- | --- | --- |
| 2 | Chapter | 85: electrical machinery and equipment |
| 4 | Heading | 8528: monitors, projectors and televisions |
| 6 | Sub-heading | an international sub-heading under 8528 |
| 8 | Tariff item | India's own, most detailed level |

## SAC: codes for services

**SAC** (Services Accounting Code) is India's system for services. SAC codes have 6 digits and all start with **99**. For example, accounting and bookkeeping services are under heading **9982** (legal and accounting services).

## How many digits do you need?

| Aggregate turnover in the previous year | HSN on invoices |
| --- | --- |
| Up to ₹5 crore | 4 digits, required on B2B invoices |
| Above ₹5 crore | 6 digits, on all invoices |

The same codes go into the **HSN summary** table of your GSTR-1, which now asks for this summary separately for B2B and B2C sales.

## How to find the right code

1. **Check your supplier's invoice**: for goods you resell, it usually shows the code.
2. **Search the GST portal**: gst.gov.in → Services → User Services → Search HSN/SAC. Type a few words describing the item.
3. **Read the chapter notes**, not just the item name: a similar-sounding item can sit in another chapter with another rate.
4. **Ask your accountant**, or look for an advance ruling, for items that are hard to classify.

## What if the code is wrong?

- A wrong code can mean a **wrong tax rate**. If you charged too little, you pay the difference with **interest** and possibly a **penalty**.
- Your customer's credit can be questioned, and your GSTR-1 may not match your e-way bills.
- A missing HSN on a B2B invoice is itself a mistake on the invoice.

## Codes in Foxlator

In [Foxlator](/) you save the HSN or SAC code and the GST rate once on each product or service. Every invoice then carries the right code and rate, and the **HSN summary** for GSTR-1 is built from your invoices automatically.

*This article is general information, not tax advice. Check gst.gov.in or ask your accountant before classifying an item.*
`,
  },
];

export const postBySlug = (slug: string): Post | undefined => POSTS.find((p) => p.slug === slug);

/** Words ÷ 200, at least 1. */
export const readMinutes = (p: Post) => Math.max(1, Math.round(p.body.split(/\s+/).filter(Boolean).length / 200));

export const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** **bold**, *italic* and [text](/path or https://…) inside one line (already-escaped text). */
function inline(s: string): string {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\(((?:\/|https:\/\/)[^)\s]*)\)/g, '<a href="$2">$1</a>');
}

/** The small Markdown subset used by POSTS, to HTML. Content is ours, but every text is escaped all the same. */
export function mdToHtml(md: string): string {
  const out: string[] = [];
  const lines = md.trim().split("\n");
  for (let i = 0; i < lines.length; ) {
    const line = lines[i].trim();
    if (!line) { i++; continue; }
    if (line.startsWith("### ")) { out.push(`<h3>${inline(line.slice(4))}</h3>`); i++; continue; }
    if (line.startsWith("## ")) { out.push(`<h2>${inline(line.slice(3))}</h2>`); i++; continue; }
    const block = (test: RegExp) => { const rows: string[] = []; while (i < lines.length && test.test(lines[i].trim())) rows.push(lines[i++].trim()); return rows; };
    if (/^- /.test(line)) { out.push(`<ul>${block(/^- /).map((r) => `<li>${inline(r.slice(2))}</li>`).join("")}</ul>`); continue; }
    if (/^\d+\. /.test(line)) { out.push(`<ol>${block(/^\d+\. /).map((r) => `<li>${inline(r.replace(/^\d+\. /, ""))}</li>`).join("")}</ol>`); continue; }
    if (line.startsWith("|")) {
      const rows = block(/^\|/).map((r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
      const [head, , ...body] = rows;
      out.push(`<div class="table-wrap"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    const para = block(/^(?!#|- |\d+\. |\|).+/);
    out.push(`<p>${inline(para.join(" "))}</p>`);
  }
  return out.join("\n");
}
