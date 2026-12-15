# Cart Bug Fixes

| No. | Bug | Fix |
|---|---|---|
| 1 | Incorrect product ID comparison | Used strict equality (===). |
| 2 | Quantity was not incrementing | Assigned the updated quantity. |
| 3 | Removing an item affected other items | Used splice(index, 1). |
| 4 | Cart total loop had an incorrect boundary | Changed the loop condition to i < cart.length. |
| 5 | Cart count showed number of products only | Calculated total quantity using reduce(). |
| 6 | Cart display was not updated after removal | Called renderCart() after removal. |