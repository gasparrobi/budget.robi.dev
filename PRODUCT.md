# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: anyone in Hungary with a bank account who wants control over their personal spending. They arrive as strangers with a bank statement export and need to understand both the tool and how it treats their financial data.

Only OTP Bank customers can use it with their own data today. OTP is the first supported bank, not the intended limit of the audience.

## Product Purpose

Help people actively budget: see where their money went, then plan and steer what comes next.

The product began as the author's personal year-end review of OTP transactions, and the current site still does only the looking back. Active budgeting is the confirmed direction, not a shipped capability. Success means users can act on their spending, not just view a summary of it.

## Positioning

Works from the transaction export a Hungarian bank already provides, using that bank's own categories and partner names, with no bank login or connection. Visitors see a working dashboard before they hand over anything.

This describes the current mechanism. The long-term claim depends on the open bank-data decision below.

## Operating Context

- The user signs in to OTP InternetBank, opens "számlatörténet", picks dates, downloads the transactions as xlsx, then selects or drops the file on the site.
- Results depend on the bank's categorization. The FAQ currently tells users to correct categories in the OTP app, or edit the xlsx by hand.
- Credit card repayments can appear as both income and expense and distort totals. The FAQ currently tells users to delete those rows by hand.

## Capabilities and Constraints

### Available today

- Import of one OTP xlsx file. Only the first sheet is read, and each upload replaces the previous one.
- Total income and total expense; top categories by amount and by transaction count; top partners by amount and by count; spending breakdown by category; monthly income and expense trend.
- "Összegek elrejtése" hides amounts for viewing around other people.
- "Adatok törlése" removes the stored data and returns to the demo.
- The parser depends on these OTP column names: `Tranzakció dátuma`, `Bejövő/Kimenő`, `Összeg`, `Költési kategória`, `Partner neve`.
- Amounts are formatted as HUF in the `hu-HU` locale.
- Next.js static export; no backend is used by the product.

### Planned, not built

- Monthly limits per spending category, compared with actual spending.
- Savings goals with progress.
- Recategorizing and excluding transactions in the app.
- Adding exports over time to build a history.
- Support for banks other than OTP. Which banks, and in what order, is undecided.

### Open decisions

- **Where bank data lives.** Today the file is parsed in the browser and its rows are kept in `localStorage`; the FAQ promises that files never reach a server. Whether that stays permanent, becomes a default with opt-in sync, or gives way to accounts is undecided. Until the owner decides, the current promise holds and no work may break it.
- **Language.** The interface is Hungarian today. It is not a confirmed permanent limit.
- **Pricing and source.** The site is free, its source is public, and it links to Buy Me a Coffee. None of these is a confirmed permanent commitment.

## Brand Commitments

- Demo data comes first: a visitor sees a working dashboard with sample numbers before uploading anything, and is told clearly that it is demo data.

No product name, logo or voice has been confirmed. The site is identified by its domain, budget.robi.dev, and the title "Személyes pénzügyi statisztikák (OTP)".

## Evidence on Hand

- Demo dataset: `src/components/Chart/sampleData.js`. It is fictional and covers 2022.
- FAQ copy covering purpose, supported banks, data handling, export steps and data quality: `src/components/Faq.jsx`, also in `README.md`.
- Share image showing the current dashboard: `public/og-image.jpg`.
- Public source: https://github.com/gasparrobi/budget.robi.dev

There are no testimonials, user counts, press, security audits, or bank partnerships or endorsements. Do not invent or imply any, including an affiliation with OTP Bank.

## Product Principles

1. **Show it working before asking for anything.** The demo earns the upload.
2. **Lead from insight to action.** Looking back matters because it informs a limit, a goal or a correction.
3. **Say exactly what happens to the data.** Claims about bank data must match what the code does, and change before or with the behaviour.
4. **Let people correct the numbers.** Bank categories and totals can be wrong; fixing them belongs in the product, not in a spreadsheet.
5. **Do not assume OTP.** It is the first source, so new work should leave room for other banks while being honest about what is supported now.
