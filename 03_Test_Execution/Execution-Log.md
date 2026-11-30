# ShoeMart Test Execution Log

**Run date:** 30 November 2026

The [UI run](UI-Run.jsonl) used React Testing Library and jsdom, with seeded responses and a fixture customer session. The [API run](API-Run.jsonl) used Node HTTP requests against the actual Express server and a temporary local MongoDB database. UI-04 and UI-06 were also rerun in Microsoft Edge with the same fixture data. See the [browser evidence](../07_Screenshots/README.md). A full manual browser run and a run in Postman are pending.

| Case | Actual result | Status |
| --- | --- | --- |
| UI-01 | Both cards showed the fixture names, brands, descriptions, and prices. | Pass |
| UI-02 | Searching for `rUnNeR` left only Portfolio Runner visible. | Pass |
| UI-03 | An unmatched search left zero product cards. | Pass |
| UI-04 | The cart contained one runner at quantity 1 and ₹1,200 total. | Pass |
| UI-05 | Quantity reached 2 and total reached ₹2,400. A third unit was blocked with an out-of-stock warning. | Pass |
| UI-06 | Quantity stayed at 1 and total at ₹1,200, but the cart displayed “Portfolio Runner Quantity Reduced.” | [Fail](../04_Defect_Reports/SHM-001.md) |
| UI-07 | Removing the sole item displayed “No items in cart.” | Pass |
| UI-08 | Portfolio Walker had a disabled “Out Of Stock” button. | Pass |
| API-01 | HTTP 200 returned both seeded products. | Pass |
| API-02 | HTTP 200 returned the expected runner ID, name, price 1200, and stock 2. | Pass |
| API-03 | HTTP 200 returned only Portfolio Runner. | Pass |
| API-04 | HTTP 200 returned an empty array. | Pass |
| API-05 | HTTP 404 returned “Product not found.” | Pass |
