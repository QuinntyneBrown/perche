---
name: creating-journeys
description: Create and maintain docs/journeys.md, the app's user journeys ranked by product value with remaining effort and completion. Use for journey inventories, prioritization, progress estimates and the review after every repository change.
---

# Maintain app journeys

Create or refresh `docs/journeys.md` before finishing each change. Review the diff against the existing table and include any updates in the same change. Leave the file untouched when it is already accurate.

Read the product brief, requirements, designs and relevant issues for intended outcomes. Compare them with the implementation and test results for actual progress. Cover every distinct user goal, including planned, partial and completed journeys. Include recovery and accessibility paths where they represent distinct outcomes. Exclude the issue viewer, developer tooling and internal tasks.

Write exactly one Markdown table. Start on the first line with these two lines and append one row per journey. Omit titles, overviews, notes, totals and all other content. If the app has no defined journeys yet, keep just the header and separator.

```markdown
| Name | Description | Effort (days) | Completion % |
| --- | --- | ---: | ---: |
```

- Rank by descending product value. Follow explicit priorities, then weigh how central the outcome is to the product, how many users need it and the cost of failure. Keep ties stable.
- Use a short verb phrase for the name and one concrete sentence describing the user's action and outcome. Escape literal pipes.
- Estimate remaining working days for one intermediate developer, including integration, testing and verification. Use a nonnegative number, allowing fractions. Use zero only for completed journeys.
- Estimate completion from the share of required behavior demonstrably working, weighted by significance. Use whole percentages from 0% for no demonstrated behavior to 100% for a verified end-to-end outcome. Plans, mockups and closed tickets alone earn no credit.

Reconcile additions, changed scope, regressions and removals. Preserve supported estimates for unaffected rows. Check coverage, unique names, ranking, four cells per row and consistency between remaining effort and completion.
