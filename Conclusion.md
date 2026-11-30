# Conclusion

We tested ShoeMart, an online footwear shopping application, using its React storefront and Express product API. The scope covered the catalog, search, product details API, and cart. We used equivalence partitioning, boundary value analysis, and state transitions to design the cases, and documented the stock and minimum-quantity rules in a decision table.

The recorded suite ran 13 checks. Twelve passed and one failed. The failure was [SHM-001](04_Defect_Reports/SHM-001.md). Pressing minus at quantity 1 showed a reduction message while the cart kept the quantity and total unchanged.

The automated UI suite used fixture responses. The API suite ran against ShoeMart’s Express server with a temporary MongoDB database. See the [execution summary](06_Test_Reports/Execution-Summary.md) for the results and the [demo guide](06_Test_Reports/Faculty-Demo.md) for the presentation sequence.
