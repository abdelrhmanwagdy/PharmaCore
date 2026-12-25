# PharmaCore — Versioned Product & Technical Plan

## Context
PharmaCore is a new pharmacy management system for the Egyptian market (the project folder `c:\abdelrhman\PharmaCore` is empty). It should combine:
- the core features found in Egyptian and international pharmacy systems (drug database, POS, batch/expiry, ETA e-invoicing, insurance, controlled drugs, alternatives, and more)
- the features from the reference pricing screenshot: inventory, purchases and suppliers, sales and customers, payments and receipts, technical support, and concurrent-user licensing.

The features ship in versions, starting with the core a pharmacy chain needs to run day to day.

**Decisions made:** Java Spring Boot backend · web app that keeps working offline · chains (multi-branch) supported from V1 · roadmap plus technical plan.

---

## Version Roadmap

### V1 — Core MVP: a chain can run sales and stock on it
| Area | Features |
|---|---|
| Users & branches | Organization → branches. Users with roles (Owner, Branch Manager, Pharmacist, Cashier). Login. Per-branch permissions. Each branch stores its address, map location (latitude/longitude), phone and opening hours. These fields prepare for the V3 pharmacy network and the V4 drug finder. |
| Drug catalog | Import the Egyptian drug list (CSV/Excel): brand name, active ingredient, form, strength, barcode(s), public price. Search by brand, ingredient or barcode. Manual add/edit. |
| Inventory *(screenshot)* | Stock per branch, per batch, with expiry. Sale picks the batch that expires first (FEFO). Stock adjustments (damage, count corrections). Expiry alerts (30/60/90 days). Low-stock alerts. |
| Branch transfers | Request, send and receive stock between branches. Stock levels across all branches in one view. |
| Purchases & suppliers *(screenshot)* | Supplier records. Purchase invoices that receive stock with batch, expiry and cost. Purchase returns. |
| Sales & customers *(screenshot)* | Fast POS: barcode scanning, search, quantity in boxes or strips, discounts, sale returns, receipt printing (Arabic). Basic customer records with credit balance. |
| Payments & receipts *(screenshot)* | Cash, card and credit payments. Customer collections, supplier payments. Supplier and customer balances. |
| Shifts | Open and close a cashier shift, with expected vs counted cash. |
| Offline POS | POS keeps selling during internet outages and syncs when the connection returns. |
| Reports (basic) | Daily sales per branch, stock value, expiring items, supplier balances, shift report. |
| UI | Arabic (RTL) and English. |

### V2 — Egypt compliance & pharmacy intelligence
- **ETA e-invoice and e-receipt** integration (Egyptian Tax Authority). *This is required by law. Design invoices in V1 so they hold every field ETA needs, and ship V2 before selling to pharmacies that must comply.*
- **Drug alternatives**: suggest in-stock items with the same active ingredient and strength at POS.
- **Controlled drugs register**: narcotic and psychotropic records with prescription details and a regulatory report.
- **Insurance and contract customers**: company accounts, co-pay %, coverage lists, monthly claims.
- **Reorder suggestions** based on sales speed and minimum stock, turned into purchase orders.
- **Price-list updates**: import new official prices and update stock prices.
- **Full audit log**: who changed prices, discounts, stock or deleted invoices.
- **Advanced reports**: profit per item and branch, fast and slow movers, dead stock, comparison across branches.

### V3 — Growth, customer engagement & SaaS commercial features
- **Licensing and subscriptions** *(screenshot)*: plans with feature modules (on/off), a **concurrent-users limit** per plan, and a support term (for example, one year) with an expiry date.
- **Customer engagement**: medication history, refill reminders by WhatsApp or SMS, loyalty points.
- **Delivery orders**: phone and WhatsApp orders, driver assignment, delivery status.
- **Owner mobile dashboard**: sales and alerts across all branches on a phone.
- **Data**: automatic cloud backups, full data export, an integration API (accounting, e-commerce).
- **Central purchasing** for chains: a warehouse or head office buys and distributes to branches.
- **Pharmacy network (pharmacies only)**: a pharmacist who is out of a drug can see which nearby PharmaCore pharmacies have it and send the customer there. Pharmacies join only if they opt in, and others see "available" or "not available", never quantities or costs. Controlled drugs are never shown. This also tests how accurate the stock data is before V4.

### V4 — Public drug finder (customer-facing add-on)
A separate customer app or website built on PharmaCore's live stock data. It is not part of the management app.
- **Drug search**: a customer searches by drug name or active ingredient and sees nearby opted-in pharmacies that have it, on a map, with distance, phone and opening hours.
- **Shows availability only**: never quantities or costs. Controlled drugs are never listed, and prescription-only drugs are labelled.
- **Later**: reserve for pickup, then possibly ordering and delivery (linked to V3 delivery orders).
- **Business model**: a subscription to appear in search, or a fee per reservation or order.
- **Before launch**: check Egyptian Drug Authority rules on showing and selling medicines online, and have enough pharmacies in each target area to make search useful.
- **Technical**: a public read-only search API kept separate from the management API (caching and rate limiting), a published availability snapshot per branch instead of direct queries on stock tables, and a geo search (PostGIS).

*Technical support (from the screenshot) is a business service, not software. The V3 licensing module only stores each customer's support term.*

---

## Technical Plan

### Stack
- **Backend:** Java 25, Spring Boot 4.2, Lombok, Spring Web, Spring Data JPA, Spring Security (JWT access and refresh tokens), Bean Validation, Flyway migrations, MapStruct, springdoc-openapi.
- **Database:** PostgreSQL 18.
- **Frontend:** Angular 22 (standalone components and signals, SCSS, no SSR) as a **PWA** using `@angular/pwa` (service worker), PrimeNG with the Aura theme for UI components (data tables, forms, RTL support), Transloco for Arabic (default) and English switched at runtime with RTL, Dexie (IndexedDB) for offline data, and Angular HttpClient with interceptors for JWT and branch context.
- **Build and run:** Maven, Docker Compose (app + Postgres) for local development.
- **Tests:** JUnit 5, Testcontainers (Postgres), Angular's default unit test runner and Playwright for the frontend.

### Architecture
A **modular monolith**: one Spring Boot app with a package per domain, which can be split into services later if needed.
```
backend/src/main/java/com/pharmacore/
  common/        (base entities, errors, money, tenant context)
  auth/          (users, roles, JWT)
  organization/  (organization, branches)
  catalog/       (drugs, barcodes, active ingredients)
  inventory/     (batches, stock movements, transfers, adjustments)
  purchasing/    (suppliers, purchase invoices, returns)
  sales/         (POS invoices, returns, shifts)
  customers/
  payments/      (payments, collections, balances)
  reporting/
  sync/          (offline sync endpoint)
frontend/src/app/
  core/ (auth, interceptors, guards), shared/ (components), offline/,
  features/<same domains> (lazy-loaded routes)
frontend/src/assets/i18n/ (ar.json, en.json)
```

### Key design rules (set in V1 so later versions don't need a rewrite)
- **Multi-branch:** every operational row has `organization_id` and `branch_id`. Each request carries the user's organization and branch, and queries are filtered by them.
- **Stock is a ledger:** an append-only `stock_movement` table (purchase, sale, return, transfer, adjustment) keyed by batch. Current stock is a maintained summary, so every quantity can be explained.
- **Money:** `BigDecimal` / `NUMERIC(12,2)`. Prices are stored per batch and on each invoice line.
- **Offline sync:** the client creates UUIDs for invoices and saves offline sales to an outbox in IndexedDB. `POST /api/sync` accepts them idempotently (duplicate UUIDs are ignored). The server owns the true stock level; offline sales that push stock negative are accepted and flagged for review. The catalog and stock snapshot are cached on the client for offline searching.
- **ETA-ready invoices:** invoice and line tables already hold tax fields, item codes and customer tax ID, plus status fields for later submission.

### Core data model (V1)
`organization, branch (incl. address, lat/lng, phone, opening hours), app_user, role, user_branch_role` · `drug, drug_barcode, active_ingredient, drug_ingredient` · `supplier, purchase_invoice, purchase_invoice_line, purchase_return` · `batch (drug, branch, batch_no, expiry, cost, price), stock_movement, stock_balance, stock_transfer, stock_transfer_line, stock_adjustment` · `customer, sales_invoice, sales_invoice_line, sales_return, shift` · `payment, payment_allocation`.

### V1 build order
1. Project skeleton: Spring Boot, Postgres, Flyway, Docker Compose, Angular PWA shell, i18n with RTL, CI.
2. Auth, organization and branches, roles and permissions.
3. Drug catalog and Excel/CSV import of the Egyptian drug list.
4. Suppliers and purchase invoices (stock comes in as batches through `stock_movement`).
5. Inventory views, adjustments, expiry and low-stock alerts, branch transfers.
6. POS sales, returns, receipts, shifts.
7. Customers, payments, collections, balances.
8. Offline POS (outbox and sync endpoint).
9. Basic reports.
10. Hardening: audit fields, backups, a performance check of POS search on a full drug list.

---

## Verification
- **Backend:** unit tests for stock rules (FEFO picking, the stock ledger, returns, transfers) and integration tests with Testcontainers Postgres for each module's API.
- **Frontend:** Playwright end-to-end tests of the main flows: login → purchase invoice receives stock → POS sale by barcode → return → close the shift → the daily report matches.
- **Offline:** in Playwright, switch the browser offline, make sales, go back online, and check that the sync creates each invoice exactly once and stock is correct.
- **Multi-branch:** check that a user of branch A cannot see branch B's data, and that a transfer from A to B moves stock in both branches.
- **Manual:** `docker compose up`, open the PWA in Arabic, import a sample drug list and run a full day: purchase, sell, return, transfer, close the shift.
