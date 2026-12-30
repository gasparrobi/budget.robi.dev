# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: anyone in Hungary with a bank account who wants control over their personal spending. They arrive as strangers with a bank statement export and need to understand both the tool and how it treats their financial data.

Only OTP Bank customers can use it with their own data today. OTP is the first supported bank, not the intended limit of the audience.

## Product Purpose

Help people actively budget: see where their money went, then plan and steer what comes next.

The product began as the author's personal year-end review of OTP transactions. Limits, goals and corrections now make it a budgeting tool. Success means users can act on their spending, not just view a summary of it.

## Positioning

Works from the transaction export a Hungarian bank already provides, using that bank's own categories and partner names, with no bank login or connection. Visitors see a working dashboard before they hand over anything.

This describes the current mechanism. The long-term claim depends on the open bank-data decision below.

## Operating Context

- The user signs in to OTP InternetBank, opens "számlatörténet", picks dates, downloads the transactions as xlsx, then selects or drops the file on the site.
- Results start from the bank's categorization. Users correct it in the app, for one transaction or for every transaction of a partner.
- Credit card repayments can appear as both income and expense and distort totals. Users exclude them in the app.

## Capabilities and Constraints

### Available today

- Two pages: the landing page at `/` and the app at `/app`. The app opens on demo data until the user imports something; `/app?demo` always shows the demo and never changes saved data.
- Several OTP xlsx imports. Only the first sheet is read. Overlapping transactions count once, and each import can be removed.
- Income, expense and balance for the whole period or one month; monthly trend; running spend within a month against the previous one; spending by category; top partners by amount or count.
- Monthly limits per category, savings goals with the monthly amount needed.
- A transaction table with search, filters (direction, categories, state, dates, amounts), sorting and multiple selection. One or many transactions can be recategorized, excluded from totals, or deleted. Each change can be undone, and deleted transactions can be restored later; their bank rows stay in the browser until the import or all data is deleted.
- Partner rules: every transaction whose partner contains a text goes into a category, for existing and later imports. The user's own choice for a transaction wins over a rule, and the longest matching text wins between rules.
- Recurring payments: finds weekly, monthly, quarterly and yearly expenses from their dates and amounts, and shows the monthly cost, the next expected date, price changes, new and stopped ones. Judged at the last day of the data. The user can hide a payment that is not really recurring.
- Own transfers: suggests groups that look like money moved between the user's own accounts, by equal amounts leaving and arriving within days, or by name. Nothing is left out until the user confirms; the answer also covers later imports.
- Month-end forecast: what is spent, plus recurring bills still to come, plus usual everyday spending from the last 90 days. Only for the current month, counted from the last day of the data.
- An unfinished last month is compared with the same days of the month before, and stays out of monthly averages.
- Categories can be renamed, merged, and given an icon and colour. A new name also covers later imports; limits, rules and corrections follow it, and merged limits add up.
- A transaction can be split between categories. The first part is what the others leave over. Recurring payments and own transfers still see it as one payment.
- Backup: all own data to an unencrypted json file and back; loading one replaces the current data after a confirmation. The filtered transaction list can be downloaded as xlsx.
- "Összegek elrejtése" hides amounts for viewing around other people.
- "Minden adat törlése" removes everything stored and returns to the demo.
- The parser depends on these OTP column names: `Tranzakció dátuma`, `Bejövő/Kimenő`, `Összeg`, `Költési kategória`, `Partner neve`.
- Amounts are formatted as HUF in the `hu-HU` locale.
- Next.js static export; no backend is used by the product.

### Planned, not built

- Support for banks other than OTP. Which banks, and in what order, is undecided. New formats go in `src/lib/banks`.

### Open decisions

- **Where bank data lives.** Today the file is parsed in the browser and its rows are kept in `localStorage`; the FAQ promises that files never reach a server. Whether that stays permanent, becomes a default with opt-in sync, or gives way to accounts is undecided. Until the owner decides, the current promise holds and no work may break it.
- **Language.** The interface is Hungarian today. It is not a confirmed permanent limit.
- **Pricing and source.** The site is free, its source is public, and it links to Buy Me a Coffee. None of these is a confirmed permanent commitment.

## Brand Commitments

- Demo data comes first: a visitor sees a working dashboard with sample numbers before uploading anything, and is told clearly that it is demo data.

No product name, logo or voice has been confirmed. The site is identified by its domain, budget.robi.dev, and the wordmark "Budget".

## Evidence on Hand

- Demo dataset: `src/lib/demo.js`. It is fictional and covers the last 12 complete months.
- FAQ copy covering purpose, supported banks, data handling, export steps and data quality: `src/components/landing/Sections.jsx`, also in `README.md`.
- Share image showing the landing page: `public/og-image.jpg`.
- Public source: https://github.com/gasparrobi/budget.robi.dev

There are no testimonials, user counts, press, security audits, or bank partnerships or endorsements. Do not invent or imply any, including an affiliation with OTP Bank.

## Product Principles

1. **Show it working before asking for anything.** The demo earns the upload.
2. **Lead from insight to action.** Looking back matters because it informs a limit, a goal or a correction.
3. **Say exactly what happens to the data.** Claims about bank data must match what the code does, and change before or with the behaviour.
4. **Let people correct the numbers.** Bank categories and totals can be wrong; fixing them belongs in the product, not in a spreadsheet.
5. **Do not assume OTP.** It is the first source, so new work should leave room for other banks while being honest about what is supported now.
