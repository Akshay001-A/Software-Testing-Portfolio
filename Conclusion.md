# Conclusion

We tested ShoeMart, an online footwear shopping application, using its React storefront and Express product API. The scope covered the catalog, search and filters, product details API, cart, and checkout confirmation. We used equivalence partitioning, boundary value analysis, state transitions, and decision tables.

The expanded suite ran 30 checks. Twenty-eight passed and two failed. Both failures involved cart feedback. [SHM-001](04_Defect_Reports/SHM-001.md) records a reduction message at minimum quantity. [SHM-002](04_Defect_Reports/SHM-002.md) records an add confirmation at maximum stock.

The automated UI suite used fixture responses. The API suite ran against ShoeMart’s Express server with a temporary MongoDB database. See the [execution summary](06_Test_Reports/Execution-Summary.md) for the results and the [demo guide](06_Test_Reports/Faculty-Demo.md) for the presentation sequence.
