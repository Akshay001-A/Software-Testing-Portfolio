# ShoeMart Test Cases

| Case | Technique | Steps and expected outcome |
| --- | --- | --- |
| SEL-01 | Functional | Open the catalog and compare rendered product names and a brand with the original MongoDB records. |
| SEL-02 | Equivalence partitioning | Search using mixed case. Verify matching products and clear search to restore the full catalog. |
| SEL-03 | State transition | Add one available shoe and open the cart. The correct product appears once at quantity one and the catalog price. |
| SEL-04 | State transition | Remove the sole product. The empty-cart message appears. |
| SEL-05 | Boundary value analysis | Press minus at quantity one. The quantity and total stay the same, with no reduction confirmation. |
| PM-01 | Functional | Load the catalog. Expect HTTP 200 and required fields for the returned products. |
| PM-02 | Equivalence partitioning | Retrieve an existing product. Expect HTTP 200 and details matching the listing. |
| PM-03 | Equivalence partitioning | Search by a mixed-case keyword. Expect the corresponding catalog products. |
| PM-04 | Equivalence partitioning | Search by an unknown keyword. Expect HTTP 200 and an empty array. |
| PM-05 | Equivalence partitioning | Request a valid-format product ID absent from the catalog. Expect HTTP 404 and the missing-product message. |
| PM-06 | Equivalence partitioning | Filter by an existing brand. Expect only products belonging to that brand. |
| PM-07 | Equivalence partitioning | Filter by an existing category. Expect only products in that category. |
| PM-08 | Decision table | Combine a matching keyword and category. Expect products that satisfy both filters. |
| PM-09 | Decision table | Combine conflicting filters. Expect an empty array. |
| PM-10 | Decision table | Combine an existing brand and category. Expect only products satisfying both filters. |
| PM-11 | Equivalence partitioning | Filter by an unknown brand. Expect HTTP 200 and an empty array. |
| PM-12 | Boundary value analysis | Retrieve an out-of-stock product. Expect its product ID and zero stock to match the listing. |
