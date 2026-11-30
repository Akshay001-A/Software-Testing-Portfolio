# ShoeMart Test Plan

Exercise the original ShoeMart React storefront and product API against its existing MongoDB catalog.

| Module | Functionality | Cases |
| --- | --- | --- |
| Storefront catalog | Render product cards, search case-insensitively, and clear search | SEL-01 to SEL-02 |
| Shopping cart | Add and remove an in-stock item, check price and quantity, and verify feedback at the minimum | SEL-03 to SEL-05 |
| Product API | List products, retrieve details, search, combine filters, and verify stock and missing-product responses | PM-01 to PM-12 |

Selenium runs the actual React source in Microsoft Edge. The runner reads product fields from the configured MongoDB collection and serves them to the browser through a local GET-only server. A local browser session allows cart interactions. Postman sends GET requests to the deployed product API. Product IDs, prices, and stock counts were checked against MongoDB before the Postman run.

The scope covers catalog reads and browser cart behavior. Each browser case starts with a fresh page. Record actual outcomes, link screenshot evidence where available, and open a defect report for unexpected behavior.
