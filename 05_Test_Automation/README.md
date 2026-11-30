# ShoeMart Test Automation

## Selenium in VS Code

From the portfolio folder, give the Node runner the absolute path to the original ShoeMart source. It uses the source project's server configuration to read MongoDB. You can set `SHOEMART_READONLY_MONGO_URI` to provide read-only credentials for the same database.

```powershell
node ./05_Test_Automation/run-selenium-readonly.cjs "C:/path/to/ShoeMart"
```

Prerequisites include the ShoeMart client and server dependencies, Node.js, Python with Selenium, and Microsoft Edge. Use Selenium Manager or point `SHOEMART_EDGE_DRIVER` at a compatible driver. Set `SHOEMART_SCREENSHOTS` to a folder to capture the cart checks. Each case prints its outcome to the terminal. The known minimum-quantity defect causes SEL-05 to fail.

## Postman Desktop

Import the [original-catalog collection](ShoeMart-Original-Catalog.postman_collection.json) and run all 12 requests in order as one functional iteration. The first request derives the product IDs and filter values from the catalog for that run. Every request uses GET. See the [recorded run](../03_Test_Execution/Postman-Run.md).
