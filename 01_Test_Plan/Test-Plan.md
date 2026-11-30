# ShoeMart Test Plan

## Scope

| Module | Functionality | Test cases |
| --- | --- | --- |
| Catalog | Load product cards, show product information, search by name, brand, or category, clear search, and show a disabled control for out-of-stock products. | UI-01 to UI-03, UI-08 to UI-11 |
| Product API | Return catalog and product details, apply individual and combined filters, and return a 404 for a valid ID with no matching product. | API-01 to API-12 |
| Cart | Add and remove products, merge repeat adds, enforce minimum and maximum quantities, and recalculate totals across products. | UI-04 to UI-07, UI-12 to UI-15 |
| Checkout confirmation | Recheck stock before showing confirmation, handle a failed stock check, and preserve the cart when confirmation is cancelled. | UI-16 to UI-18 |

The portfolio covers customer-facing catalog, cart, and checkout confirmation behavior. Customer sign-in is a setup step. Order submission, payment processing, admin functions, and AI features are outside the planned scope.

## Environment and fixtures

Use the ShoeMart React client, Express server, a dedicated MongoDB test database, a browser, and Postman. Configure the client API URL to point to the test server. Seed the `products` collection using [products.fixture.json](products.fixture.json). Use a disposable customer account and start each independent cart test with an empty cart.

| Product | Price | Stock |
| --- | ---: | ---: |
| Portfolio Runner | ₹1,200 | 2 |
| Portfolio Walker | ₹800 | 0 |
| Portfolio Hiker | ₹1,500 | 3 |

## Approach and completion criteria

- Use equivalence partitioning for matching versus unmatched searches and existing versus missing products.
- Use boundary value analysis for minimum cart quantity and maximum available stock.
- Use state transition testing for empty cart, cart with a product, and return to empty cart.
- Use decision tables for cart quantity rules, combinations of catalog filters, and checkout stock outcomes. Simulate a catalog outage at the UI integration boundary.
- Run the API checks against the local test database and the UI checks with seeded catalog responses. Record the runner used for each check.
- Record actual results and status per case. Report observed mismatches with reproduction steps and link the evidence. Summarize pass, fail, blocked, and pending cases separately.
- Run SEL-01 through SEL-04 separately in Selenium using a read-only snapshot of the original catalog. Use a local customer session and keep cart changes in the browser.
