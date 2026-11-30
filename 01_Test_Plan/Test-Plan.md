# ShoeMart Test Plan

## Scope

| Module | Functionality | Test cases |
| --- | --- | --- |
| Catalog | Load product cards, show product information, search by keyword, and show a disabled control for out-of-stock products. | UI-01 to UI-03, UI-08, API-01, API-03, API-04 |
| Product details API | Retrieve a product by ID and return a 404 for a valid ID with no matching product. | API-02, API-05 |
| Cart | Add and remove a product, change quantity within stock limits, and recalculate the total. | UI-04 to UI-07 |

The portfolio covers customer-facing catalog and cart behavior. Customer sign-in is a setup step. Order submission, payments, admin functions, and AI features are outside the planned scope.

## Environment and fixtures

Use the ShoeMart React client, Express server, a dedicated MongoDB test database, a browser, and Postman. Configure the client API URL to point to the test server. Seed the `products` collection using [products.fixture.json](products.fixture.json). Use a disposable customer account and start each independent cart test with an empty cart.

| Product | Price | Stock |
| --- | ---: | ---: |
| Portfolio Runner | ₹1,200 | 2 |
| Portfolio Walker | ₹800 | 0 |

## Approach and completion criteria

- Use equivalence partitioning for matching versus unmatched searches and existing versus missing products.
- Use boundary value analysis for minimum cart quantity and maximum available stock.
- Use state transition testing for empty cart, cart with a product, and return to empty cart.
- Run the API checks against the local test database and the UI checks with seeded catalog responses. Record the runner used for each check.
- Record actual results and status per case. Report observed mismatches with reproduction steps and link the evidence. Summarize pass, fail, blocked, and pending cases separately.
