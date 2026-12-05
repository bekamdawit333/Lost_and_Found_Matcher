# Member 3: Match Score Examples

These examples apply the rules in [BR-05 of the SRS](./Lost_and_Found_Matcher_SRS.md#5-business-rules).
Each listed word is a distinct, non-common word that appears once, so the word
share can be calculated without rounding.

## Example 1: Full match

| Detail | Lost report | Found item |
| :--- | :--- | :--- |
| Category | Bags | Bags |
| Location | Main Library | Main Library |
| Date | November 1, 2026 | November 3, 2026 |
| Title | cobalt satchel | cobalt satchel |
| Description | moonstone brass zipper | moonstone brass zipper |

- Category is the same, so the item is eligible for scoring.
- Location matches: **30 points**.
- The item was found 2 days after the loss: **30 points**.
- All 5 of the report's words are shared: 5 / 5 * 40 = **40 points**.
- **Total: 100 points.** The item is shown.

## Example 2: Below the cut-off

| Detail | Lost report | Found item |
| :--- | :--- | :--- |
| Category | Jewelry | Jewelry |
| Location | Main Library | Sports Centre |
| Date | November 1, 2026 | November 11, 2026 |
| Title | amber locket | violet brooch |
| Description | quartz enamel clasp | quartz copper pendant |

- Category is the same, so the item is eligible for scoring.
- Location does not match: **0 points**.
- The item was found 10 days after the loss: **15 points**.
- 1 of the report's 5 words is shared: 1 / 5 * 40 = **8 points**.
- **Total: 23 points.** The item is not shown because it scores below 40.

## Example 3: Exactly at the cut-off

| Detail | Lost report | Found item |
| :--- | :--- | :--- |
| Category | Electronics | Electronics |
| Location | Main Library | Main Library |
| Date | November 1, 2026 | November 21, 2026 |
| Title | onyx camera | onyx compass |
| Description | silver lens | bronze dial |

- Category is the same, so the item is eligible for scoring.
- Location matches: **30 points**.
- The item was found 20 days after the loss: **0 date points**.
- 1 of the report's 4 words is shared: 1 / 4 * 40 = **10 points**.
- **Total: 40 points.** The item is shown because the cut-off is inclusive.

## Rules that exclude an item before scoring

A different category or a found date earlier than the lost date makes an item
ineligible, even if its location and words otherwise look like a match.


