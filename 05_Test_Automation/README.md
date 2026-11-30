# ShoeMart Test Automation

## Postman Desktop with the original catalog

Import [ShoeMart-Original-Catalog.postman_collection.json](ShoeMart-Original-Catalog.postman_collection.json), select the collection, and run all 12 requests in order with one functional iteration. The first request derives the product ID, search term, and filters for use during the run. The collection uses the deployed ShoeMart API and sends only GET requests. See the [Postman run report](../03_Test_Execution/Postman-Run.md).

## Local test runners

From the portfolio root, run these commands with Node.js 20 or later. Set the final argument to your ShoeMart source folder. Install the application dependencies separately in its `server` and `client` folders.

```powershell
node ./05_Test_Automation/run-local-api-checks.cjs "C:/path/to/ShoeMart"
node ./05_Test_Automation/run-ui-checks.cjs "C:/path/to/ShoeMart"
```

The API runner requires `mongod` on PATH (or its full path in `SHOEMART_MONGOD`). It starts the app’s Express server against a temporary MongoDB database and seeds it with the [three fixture products](../01_Test_Plan/products.fixture.json). It runs the 12 fixture API checks using Node assertions.

The UI runner loads the actual React app in jsdom with React Testing Library. It uses seeded responses in place of network requests and a disposable in-memory customer session. A failing check exits with status 1 and prints the observed result.

## Selenium with the original catalog

This separate suite runs the original React source in Microsoft Edge. It reads the existing MongoDB `products` collection once, then serves those products to the browser through a local GET-only server. The runner uses a local test session, and all cart changes are browser state. The run does not start the ShoeMart backend or submit an order.

| Case | Browser check |
| --- | --- |
| SEL-01 | Verify that the storefront cards match the MongoDB catalog snapshot. |
| SEL-02 | Search for an existing product using mixed case, then clear the search and check that the catalog returns. |
| SEL-03 | Add an in-stock product and check the displayed product, quantity of 1, and cart total. |
| SEL-04 | Remove the sole product and verify the empty cart message. |

Install the Python `selenium` package and use Microsoft Edge with its matching WebDriver. Selenium Manager can locate the driver, or set `SHOEMART_EDGE_DRIVER` to an existing driver. The runner uses `server/.env` from the ShoeMart source folder. Set `SHOEMART_READONLY_MONGO_URI` to use read-only credentials for the same database.

```powershell
node ./05_Test_Automation/run-selenium-readonly.cjs "C:/path/to/ShoeMart"
```
