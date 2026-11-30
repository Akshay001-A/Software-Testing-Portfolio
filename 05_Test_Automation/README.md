# Postman Product API Tests

1. Seed the test database with [products.fixture.json](../01_Test_Plan/products.fixture.json). For example, use `mongoimport --uri mongodb://127.0.0.1:27017/shoemart_portfolio --collection products --jsonArray --file 01_Test_Plan/products.fixture.json` once on an empty test database.
2. Start ShoeMart’s Express server with `MONGO_URI` pointing to that database. Import [ShoeMart.postman_collection.json](ShoeMart.postman_collection.json) into Postman.
3. Update the collection’s `baseUrl` if the server uses a different host or port. Run the collection and save the results with the execution log.

The five GET requests cover product listing, details, matching and unmatched search, and a missing product. The expected IDs and product values come from the fixture.

## Local test runners

From the portfolio root, run these commands with Node.js 20 or later. Set the final argument to your ShoeMart source folder. Install the application dependencies separately in its `server` and `client` folders.

```powershell
node ./05_Test_Automation/run-local-api-checks.cjs "C:/path/to/ShoeMart"
node ./05_Test_Automation/run-ui-checks.cjs "C:/path/to/ShoeMart"
```

The API runner requires `mongod` on PATH (or its full path in `SHOEMART_MONGOD`). It creates a temporary local database and starts the app’s Express server. It checks the collection’s endpoints using Node assertions.

The UI runner loads the actual React app in jsdom with React Testing Library. It uses seeded responses in place of network requests and a disposable in-memory customer session. A failing check exits with status 1 and prints the observed result.
