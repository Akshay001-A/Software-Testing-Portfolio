# ShoeMart Test Execution Summary

**Run date:** 30 November 2026

| Area | Executed | Passed | Failed |
| --- | ---: | ---: | ---: |
| Catalog and cart UI | 8 | 7 | 1 |
| Product API | 5 | 5 | 0 |
| **Total** | **13** | **12** | **1** |

The product API passed its catalog, detail, search, and missing-product cases against a local MongoDB fixture database. The React checks passed for adding and removing shoes and for enforcing the stock limit. One cart feedback defect remains open. At quantity 1, pressing minus shows a reduction message even though the quantity and total stay unchanged. See [SHM-001](../04_Defect_Reports/SHM-001.md).

The UI results cover behavior in jsdom with seeded responses. Two [Edge spot checks](../07_Screenshots/README.md) confirmed the UI-04 pass and UI-06 failure. These repeat runs are excluded from the totals. A full manual browser run and a run inside Postman are pending. See the [execution log](../03_Test_Execution/Execution-Log.md) for the individual outcomes and the [Postman collection](../05_Test_Automation/ShoeMart.postman_collection.json) for the five API requests.
