# ShoeMart Test Execution Log

**Run date:** 30 November 2026

The [UI run](UI-Run.jsonl) used React Testing Library and jsdom, with seeded responses and a fixture customer session. The [API run](API-Run.jsonl) used Node HTTP requests against the actual Express server and a temporary local MongoDB database. UI-04 and UI-06 were also rerun in Microsoft Edge with the same fixture data. See the [browser evidence](../07_Screenshots/README.md). The separate [Postman Desktop run](Postman-Run.md) used the original catalog.

| Case | Actual result | Status |
| --- | --- | --- |
| UI-01 | All three cards showed the fixture names, brands, descriptions, and prices. | Pass |
| UI-02 | Searching for `rUnNeR` left only Portfolio Runner visible. | Pass |
| UI-03 | An unmatched search left zero product cards. | Pass |
| UI-04 | The cart contained one runner at quantity 1 and ₹1,200 total. | Pass |
| UI-05 | Quantity reached 2 and total reached ₹2,400. A third unit was blocked with an out-of-stock warning. | Pass |
| UI-06 | Quantity stayed at 1 and total at ₹1,200, but the cart displayed “Portfolio Runner Quantity Reduced.” | [Fail](../04_Defect_Reports/SHM-001.md) |
| UI-07 | Removing the sole item displayed “No items in cart.” | Pass |
| UI-08 | Portfolio Walker had a disabled “Out Of Stock” button. | Pass |
| UI-09 | The brand search displayed only Portfolio Hiker. | Pass |
| UI-10 | The category search displayed only Portfolio Walker. | Pass |
| UI-11 | Clearing search restored all three product cards. | Pass |
| UI-12 | Pressing minus at quantity 2 changed it to 1 and updated the total to ₹1,200. | Pass |
| UI-13 | Two adds produced one cart row at quantity 2 and total ₹2,400. | Pass |
| UI-14 | The third add left quantity 2 and total ₹2,400, but the storefront displayed “Portfolio Runner Added To Cart.” | [Fail](../04_Defect_Reports/SHM-002.md) |
| UI-15 | Two products totaled ₹2,700. Removing the runner left the hiker at ₹1,500. | Pass |
| UI-16 | Confirmation showed COD and ₹1,200. Cancel closed it and preserved the cart. | Pass |
| UI-17 | Reduced stock triggered a warning and kept checkout confirmation closed. | Pass |
| UI-18 | A simulated catalog outage showed “Stock Check Failed” and preserved the cart. | Pass |
| API-01 | HTTP 200 returned the three seeded products. | Pass |
| API-02 | HTTP 200 returned the expected runner ID, name, price 1200, and stock 2. | Pass |
| API-03 | HTTP 200 returned only Portfolio Runner. | Pass |
| API-04 | HTTP 200 returned an empty array. | Pass |
| API-05 | HTTP 404 returned “Product not found.” | Pass |
| API-06 | HTTP 200 returned only the runner and walker for the requested brand. | Pass |
| API-07 | HTTP 200 returned only the hiker for the requested category. | Pass |
| API-08 | HTTP 200 returned the runner for the matching keyword and category. | Pass |
| API-09 | HTTP 200 returned an empty array for conflicting keyword and category filters. | Pass |
| API-10 | HTTP 200 returned only the walker for the combined brand and category filters. | Pass |
| API-11 | HTTP 200 returned an empty array for the unknown brand. | Pass |
| API-12 | HTTP 200 returned walker details with stock 0. | Pass |

## Selenium run using the original MongoDB catalog

Microsoft Edge rendered the original ShoeMart React source against a read-only snapshot of 18 product records. The local test session and cart used browser state. See the [Selenium output](Selenium-Run.jsonl).

| Case | Actual result | Status |
| --- | --- | --- |
| SEL-01 | All 18 cards matched the original MongoDB catalog. | Pass |
| SEL-02 | Mixed-case search returned the expected products and clearing it restored the catalog. | Pass |
| SEL-03 | The selected shoe appeared once at quantity 1 with the correct total. | Pass |
| SEL-04 | Removing the shoe produced the empty-cart message. | Pass |
