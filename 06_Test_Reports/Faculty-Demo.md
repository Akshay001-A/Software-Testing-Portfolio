# Faculty Demonstration

| Step | Open in GitHub | What to explain or show |
| --- | --- | --- |
| 1. Introduce ShoeMart | [Portfolio README](../README.md) and [test plan](../01_Test_Plan/Test-Plan.md) | ShoeMart is an online footwear store. We tested the catalog, search, product details API, and cart using the project’s source code and two repeatable fixture products. |
| 2. Explain test design | [Test cases](../02_Test_Case_Design/Test-Cases.md) | Use UI-02 and UI-03 for matching versus unmatched searches. Use UI-05 and UI-06 for the stock limit and minimum quantity. Use UI-04 and UI-07 to show how the cart moves between empty and populated states. |
| 3. Show the evidence | [Execution log](../03_Test_Execution/Execution-Log.md) and [screenshots](../07_Screenshots/README.md) | Show UI-04, where one runner costs ₹1,200, and API-05, where a missing product returns HTTP 404. |
| 4. Explain the defect | [SHM-001](../04_Defect_Reports/SHM-001.md) | Reproduce the misleading message by adding one runner, opening the cart, and pressing minus at quantity 1. The quantity and total stay unchanged. |
| 5. Present the outcome | [Execution summary](Execution-Summary.md) and [automation](../05_Test_Automation/README.md) | The recorded suite ran 13 checks. Twelve passed and one failed. Show the runners and the importable Postman collection. The recorded API results came from the Node runner. |

For a live API demo, use the local test database and run the Node API checks, or follow the collection setup to run the requests inside Postman. Use the saved results and screenshots to walk through the cases if the test environment is unavailable during the session.
