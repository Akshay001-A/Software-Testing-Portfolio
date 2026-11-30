# ShoeMart Test Execution Log

**Run date** 30 November 2026

Selenium used the React source and a read-only snapshot of 18 original MongoDB product records. Postman used the deployed product API. A read-only MongoDB query confirmed matching product IDs, prices, and stock counts before that run.

| Case | Actual result | Status |
| --- | --- | --- |
| SEL-01 | All 18 catalog cards matched the original product records. | Pass |
| SEL-02 | Mixed-case search returned the expected matches. Clearing search restored the catalog. | Pass |
| SEL-03 | The selected shoe appeared once at quantity one and its catalog price. | Pass |
| SEL-04 | Removing the shoe restored the empty cart. | Pass |
| SEL-05 | Pressing minus produced a reduction message while quantity stayed at one and the total stayed the same. | [Fail](../04_Defect_Reports/SHM-001.md) |
| PM-01 to PM-12 | All 12 GET requests completed. All 24 assertions passed. | Pass |

- [Selenium output](Selenium-Run.jsonl)
- [Postman request results](Postman-Run.md)
