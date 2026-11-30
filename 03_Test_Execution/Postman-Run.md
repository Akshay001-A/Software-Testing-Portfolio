# Postman Desktop Run

- **Date:** 30 November 2026
- **Collection:** ShoeMart — Original Catalog (Read Only)
- **Run mode:** Local Postman Desktop Collection Runner, one functional iteration
- **Result:** 12 requests completed, 24 assertions passed, 0 failures, 0 skips, and 0 errors.

Before the run, we compared the deployed catalog with a read-only MongoDB query. The two returned the same 18 product IDs, prices, and stock counts. The Postman collection sent only GET requests and used the catalog returned at run time.

| Case | Observed result | Assertions passed |
| --- | --- | ---: |
| PM-01 | Catalog returned HTTP 200 and valid product fields. | 2 |
| PM-02 | Product details matched the catalog ID, name, price, and stock. | 2 |
| PM-03 | Mixed-case keyword returned the expected catalog products. | 2 |
| PM-04 | Unknown keyword returned an empty list. | 2 |
| PM-05 | Valid-format missing product ID returned HTTP 404 and the expected message. | 2 |
| PM-06 | Brand filter returned exactly the expected products. | 2 |
| PM-07 | Category filter returned exactly the expected products. | 2 |
| PM-08 | Keyword and category filters returned only products matching both. | 2 |
| PM-09 | Conflicting keyword and category filters returned an empty list. | 2 |
| PM-10 | Brand and category filters returned only the expected matches. | 2 |
| PM-11 | Unknown brand returned an empty list. | 2 |
| PM-12 | The selected zero-stock product's details matched the listing. | 2 |

See the [importable collection](../05_Test_Automation/ShoeMart-Original-Catalog.postman_collection.json).
