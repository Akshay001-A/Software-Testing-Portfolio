# ShoeMart Test Cases

Use the [test plan and fixtures](../01_Test_Plan/Test-Plan.md). UI cases require a signed-in customer. Start with an empty cart unless the steps specify a cart state.

| ID | Technique | Steps | Expected result |
| --- | --- | --- | --- |
| UI-01 | Functional | Open the storefront and inspect the three seeded product cards. | The runner, walker, and hiker are listed with their names, brands, descriptions, and fixture prices. |
| UI-02 | Equivalence partitioning | Enter `rUnNeR` in the storefront search. | The runner appears. The walker is excluded. |
| UI-03 | Equivalence partitioning | Enter `shm-no-such-shoe` in the storefront search. | No product cards appear. |
| UI-04 | State transition | Add one runner, then open the cart. | The runner appears once with quantity 1 and total ₹1,200. |
| UI-05 | Boundary value analysis | With one runner in the cart, press **+** twice. | The first click sets quantity 2 and total ₹2,400. The second keeps quantity 2 and shows a stock warning. |
| UI-06 | Boundary value analysis | With one runner in the cart, press **−**. | Quantity and total stay at 1 and ₹1,200. Any feedback should reflect that the quantity did not change. |
| UI-07 | State transition | Add one runner, open the cart, and click **Remove**. | The cart displays **No items in cart**. |
| UI-08 | Equivalence partitioning | Inspect the walker’s purchase control. | The card shows a disabled **Out Of Stock** button. |
| UI-09 | Equivalence partitioning | Search for the brand `trail test`. | Only Portfolio Hiker appears. |
| UI-10 | Equivalence partitioning | Search for the category `casual`. | Only Portfolio Walker appears. |
| UI-11 | State transition | Enter an unmatched search, then clear it. | The empty view returns to all three product cards. |
| UI-12 | Boundary value analysis | Add the runner twice and press **−** from quantity 2. | The quantity reaches 1 and the total becomes ₹1,200. |
| UI-13 | State transition | Click **Add to Cart** twice for the runner, then open the cart. | One cart row shows quantity 2 and a total of ₹2,400. |
| UI-14 | Boundary value analysis | Add the runner twice, wait for the previous message to clear, and attempt a third add from the catalog. | Quantity remains 2 and the total stays ₹2,400. Feedback does not claim that another item was added. |
| UI-15 | State transition | Add one runner and one hiker, open the cart, then remove the runner. | The total changes from ₹2,700 to ₹1,500 and only the hiker remains. |
| UI-16 | State transition | Add one runner, open checkout with default COD, then cancel. | Confirmation shows COD and ₹1,200. Cancelling closes confirmation and preserves the cart. |
| UI-17 | Decision table | Add two runners. Change the checkout stock response to 1 available runner, then click **Checkout**. | A stock warning appears, confirmation stays closed, and the cart keeps quantity 2. |
| UI-18 | Error handling | Add one runner. Simulate an API failure during the checkout stock check. | A stock-check error appears, confirmation stays closed, and the cart keeps quantity 1. |
| API-01 | Functional | Send `GET /api/products`. | HTTP 200 and a JSON array containing exactly the three fixture IDs. |
| API-02 | Equivalence partitioning | Send `GET /api/products/{runnerId}`. | HTTP 200 and the runner’s expected ID, name, price, and stock. |
| API-03 | Equivalence partitioning | Send `GET /api/products?keyword=rUnNeR`. | HTTP 200 and only the runner in the response array. |
| API-04 | Equivalence partitioning | Send `GET /api/products?keyword=shm-no-such-shoe`. | HTTP 200 and an empty array. |
| API-05 | Equivalence partitioning | Send `GET /api/products/{missingId}` using the collection variable. | HTTP 404 with the message `Product not found`. |
| API-06 | Equivalence partitioning | Filter by brand `ShoeMart Test`. | HTTP 200 with the runner and walker only. |
| API-07 | Equivalence partitioning | Filter by category `Hiking`. | HTTP 200 with the hiker only. |
| API-08 | Decision table | Filter by keyword `runner` and category `Running`. | HTTP 200 with the runner only. |
| API-09 | Decision table | Filter by keyword `runner` and category `Casual`. | HTTP 200 with an empty array. |
| API-10 | Decision table | Filter by brand `ShoeMart Test` and category `Casual`. | HTTP 200 with the walker only. |
| API-11 | Equivalence partitioning | Filter by brand `Unlisted Brand`. | HTTP 200 with an empty array. |
| API-12 | Boundary value analysis | Retrieve the walker using its product ID. | HTTP 200 and stock of 0 for the matching ID. |

## Selenium cases using the original catalog

| ID | Steps | Expected result |
| --- | --- | --- |
| SEL-01 | Open the storefront with the read-only MongoDB snapshot. | The rendered product names match the original catalog. |
| SEL-02 | Search for an existing name using mixed case, then clear the field. | The expected matches appear and clearing restores the catalog. |
| SEL-03 | Add an in-stock shoe and open the cart. | The selected shoe appears once with quantity 1 and the correct total. |
| SEL-04 | Remove the sole shoe from the cart. | The empty cart message appears. |

## Cart quantity decision table

| Action | Condition | Expected quantity | Expected feedback | Coverage |
| --- | --- | --- | --- | --- |
| Press **+** | Current quantity is below stock | Increase by one | Quantity update | UI-05, first click |
| Press **+** | Current quantity equals stock | Stay at stock limit | Out-of-stock warning | UI-05, second click |
| Press **−** | Current quantity equals 1 | Stay at 1 | No reduction confirmation | UI-06 |
| Press **−** | Current quantity is 2 | Decrease to 1 | Reduction confirmation is appropriate | UI-12 |
| Click **Add to Cart** | Current quantity equals stock | Stay at stock limit | No add confirmation | UI-14 |

## Checkout stock decision table

| Stock lookup | Latest stock covers the cart | Expected confirmation | Coverage |
| --- | --- | --- | --- |
| Succeeds | Yes | Opens and can be cancelled | UI-16 |
| Succeeds | No | Stays closed with a stock warning | UI-17 |
| Fails | Unknown | Stays closed with a stock-check error | UI-18 |

## Cart state transitions

```mermaid
stateDiagram-v2
    [*] --> EmptyCart
    EmptyCart --> CartWithItem: Add the runner (UI-04)
    CartWithItem --> CartWithItem: Adjust quantity within limits (UI-05, UI-06)
    CartWithItem --> EmptyCart: Remove the runner (UI-07)
```
