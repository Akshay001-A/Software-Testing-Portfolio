# ShoeMart Test Execution Summary

**Run date** 30 November 2026

| Run | Executed | Passed | Failed |
| --- | --- | --- | --- |
| Selenium in Microsoft Edge | 5 cases | 4 cases | 1 case |
| Postman Desktop | 12 GET requests, 24 assertions | 24 assertions | 0 assertions |

The Selenium catalog, search, add, and remove checks passed. The minimum-quantity check reproduced [SHM-001](../04_Defect_Reports/SHM-001.md). Postman passed the product list, detail, search, filter, stock, and missing-product checks.

Both runs used the original MongoDB catalog. Selenium read the 18 products and exercised the cart in the browser. Postman used the deployed API after its product IDs, prices, and stock counts matched the original database query.

- [Selenium output](../03_Test_Execution/Selenium-Run.jsonl)
- [Postman run report](../03_Test_Execution/Postman-Run.md)
