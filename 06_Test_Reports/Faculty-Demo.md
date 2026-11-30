# Faculty Demonstration

| Step | Open in GitHub | What to explain or show |
| --- | --- | --- |
| 1. Introduce ShoeMart | [Portfolio README](../README.md) and [test plan](../01_Test_Plan/Test-Plan.md) | ShoeMart is an online footwear store. We tested the catalog, search, product details API, cart, and checkout confirmation using the project’s source code and three fixture products. |
| 2. Explain test design | [Test cases](../02_Test_Case_Design/Test-Cases.md) | Use UI-02 and UI-03 for matching versus unmatched searches. Use UI-05 and UI-06 for the stock limit and minimum quantity. Use UI-04 and UI-07 to show how the cart moves between empty and populated states. |
| 3. Show the evidence | [Execution log](../03_Test_Execution/Execution-Log.md) and [screenshots](../07_Screenshots/README.md) | Show UI-04, where one runner costs ₹1,200, and API-05, where a missing product returns HTTP 404. |
| 4. Explain the defects | [SHM-001](../04_Defect_Reports/SHM-001.md) and [SHM-002](../04_Defect_Reports/SHM-002.md) | Show the reduction message at quantity 1 and the add confirmation after a third click on a product with stock 2. In both cases the quantity and total stay unchanged. |
| 5. Present the outcome | [Execution summary](Execution-Summary.md) and [automation](../05_Test_Automation/README.md) | The recorded suite ran 30 checks. Twenty-eight passed and two failed. Show the test runners and the importable Postman collection. The recorded API results came from the Node runner. |

For a live API demo, use the local test database and run the Node API checks, or follow the collection setup to run the requests inside Postman. Use the saved results and screenshots to walk through the cases if the test environment is unavailable during the session.

For Selenium evidence, show the [four passing checks against the original catalog](../03_Test_Execution/Selenium-Run.jsonl). Explain that MongoDB supplied the catalog and the cart interactions stayed in the browser.

In Postman Desktop, open **ShoeMart — Original Catalog (Read Only)** and show the completed run with **24 assertions passed** across 12 GET requests. Use the [Postman run report](../03_Test_Execution/Postman-Run.md) as portfolio evidence.
