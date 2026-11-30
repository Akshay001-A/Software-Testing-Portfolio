# ShoeMart Test Execution Summary

**Run date:** 30 November 2026

| Area | Executed | Passed | Failed |
| --- | ---: | ---: | ---: |
| Catalog, cart, and checkout confirmation UI | 18 | 16 | 2 |
| Product API | 12 | 12 | 0 |
| **Total** | **30** | **28** | **2** |

The product API passed its catalog, detail, search, and filter cases against a local MongoDB fixture database. The checkout UI correctly handled cancellation, reduced stock, and a simulated stock-check outage.

Two cart feedback defects remain open:

- [SHM-001](../04_Defect_Reports/SHM-001.md) — Pressing minus at quantity 1 shows a reduction message while the quantity and total stay unchanged.
- [SHM-002](../04_Defect_Reports/SHM-002.md) — A repeat add at the stock limit shows a success message while the quantity and total stay unchanged.

The UI results cover behavior in jsdom with seeded responses. Two [Edge spot checks](../07_Screenshots/README.md) from the initial suite confirmed the UI-04 pass and UI-06 failure. These repeat runs are excluded from the totals. See the [execution log](../03_Test_Execution/Execution-Log.md) for individual outcomes and the [local API runner](../05_Test_Automation/run-local-api-checks.cjs) for the 12 fixture checks.

## Selenium verification with the original catalog

All four Selenium cases passed in Microsoft Edge. They covered the 18-card catalog, mixed-case search and reset, adding one shoe and checking its total, and removing it. This separate run used a read-only snapshot of the original MongoDB products and is excluded from the 30-case fixture suite totals. See the [Selenium run log](../03_Test_Execution/Selenium-Run.jsonl).

## Postman Desktop verification with the original catalog

All 12 GET requests completed and all 24 assertions passed in Postman Desktop. The deployed catalog matched the 18 records read from the original MongoDB by product ID, price, and stock. These results are separate from the fixture suite. See the [Postman run report](../03_Test_Execution/Postman-Run.md).
