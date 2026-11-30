# ShoeMart Test Cases

Use the [test plan and fixtures](../01_Test_Plan/Test-Plan.md). UI cases require a signed-in customer. Start with an empty cart unless the steps specify a cart state.

| ID | Technique | Steps | Expected result |
| --- | --- | --- | --- |
| UI-01 | Functional | Open the storefront and inspect both seeded product cards. | The runner and walker are listed with their names, brands, descriptions, and fixture prices. |
| UI-02 | Equivalence partitioning | Enter `rUnNeR` in the storefront search. | The runner appears. The walker is excluded. |
| UI-03 | Equivalence partitioning | Enter `shm-no-such-shoe` in the storefront search. | No product cards appear. |
| UI-04 | State transition | Add one runner, then open the cart. | The runner appears once with quantity 1 and total ₹1,200. |
| UI-05 | Boundary value analysis | With one runner in the cart, press **+** twice. | The first click sets quantity 2 and total ₹2,400. The second keeps quantity 2 and shows a stock warning. |
| UI-06 | Boundary value analysis | With one runner in the cart, press **−**. | Quantity and total stay at 1 and ₹1,200. Any feedback should reflect that the quantity did not change. |
| UI-07 | State transition | Add one runner, open the cart, and click **Remove**. | The cart displays **No items in cart**. |
| UI-08 | Equivalence partitioning | Inspect the walker’s purchase control. | The card shows a disabled **Out Of Stock** button. |
| API-01 | Functional | Send `GET /api/products`. | HTTP 200 and a JSON array containing both fixture IDs. |
| API-02 | Equivalence partitioning | Send `GET /api/products/{runnerId}`. | HTTP 200 and the runner’s expected ID, name, price, and stock. |
| API-03 | Equivalence partitioning | Send `GET /api/products?keyword=rUnNeR`. | HTTP 200 and only the runner in the response array. |
| API-04 | Equivalence partitioning | Send `GET /api/products?keyword=shm-no-such-shoe`. | HTTP 200 and an empty array. |
| API-05 | Equivalence partitioning | Send `GET /api/products/{missingId}` using the collection variable. | HTTP 404 with the message `Product not found`. |

## Cart quantity decision table

| Action | Condition | Expected quantity | Expected feedback | Coverage |
| --- | --- | --- | --- | --- |
| Press **+** | Current quantity is below stock | Increase by one | Quantity update | UI-05, first click |
| Press **+** | Current quantity equals stock | Stay at stock limit | Out-of-stock warning | UI-05, second click |
| Press **−** | Current quantity equals 1 | Stay at 1 | No reduction confirmation | UI-06 |

## Cart state transitions

```mermaid
stateDiagram-v2
    [*] --> EmptyCart
    EmptyCart --> CartWithItem: Add the runner (UI-04)
    CartWithItem --> CartWithItem: Adjust quantity within limits (UI-05, UI-06)
    CartWithItem --> EmptyCart: Remove the runner (UI-07)
```
