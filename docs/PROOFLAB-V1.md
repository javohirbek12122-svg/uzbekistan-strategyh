# TALQERIN ProofLab — V1

**Status:** Working browser-side research prototype  
**Route:** #prooflab  
**Scope:** Numeric comparison between two independent groups

## Purpose

ProofLab gives a researcher a structured place to write a question, hypothesis, metric, assignment method, control conditions and success criterion before entering observations. It calculates descriptive summaries, a two-sided permutation comparison and an exploratory percentile-bootstrap interval.

This is an experimental tool, not a novel scientific discovery, certified statistical package or substitute for a domain expert. Its purpose is to make small experiments easier to document and reproduce.

## Analysis performed

- Group summaries: sample count, arithmetic mean, median, sample standard deviation, minimum and maximum.
- Difference: intervention mean minus control mean (B − A).
- Directional improvement: the sign is interpreted using the user's stated lower-is-better or higher-is-better objective.
- Standardized difference: Cohen's d using the pooled within-group sample variance.
- Permutation comparison: exact enumeration when the number of possible group assignments is at most 40,000; otherwise 12,000 seeded Monte Carlo shuffles. The reported p-value is two-sided.
- Uncertainty interval: 2,000 seeded percentile-bootstrap resamples for the mean difference.

The random-number generator is seeded from the entered observations so the same data yields the same Monte Carlo and bootstrap output. This supports reproducibility; it does not make the data representative or the design valid.

## Assumptions and interpretation

A randomization test is design-based evidence only when the allocation was genuinely randomized and the assignment mechanism matches the test. When groups are observational or allocation is unknown, the p-value is a permutation diagnostic, not a causal conclusion.

Observations should be independent within the assumed design, measured consistently, and not selected after looking at the result. Repeated measurements from the same person/device, clusters, time-series data, multiple metrics, missingness, outliers, sequential peeking and multiple comparisons need dedicated methods that V1 does not implement.

A conventional 0.05 threshold is displayed as a reference, not as an automatic discovery detector. A p-value does not measure the probability that the hypothesis is true. The bootstrap interval is a simple percentile interval and can perform poorly with very small or unusual samples. The user must plan adequate sample size and record external conditions.

## Privacy and persistence

- All calculations occur in the browser.
- Observations are not sent to Supabase or any external API.
- Saved snapshots use localStorage on the current browser/device only.
- JSON export includes the experiment protocol, raw numeric observations and analysis. Review it before sharing.
- Do not enter personal, confidential, health, financial or otherwise identifying data.

The prototype caps each group at 150 numeric observations. It does not upload files or accept arbitrary scripts.

## Next research stages

1. Validate calculations independently against established statistical software and reviewed test cases.
2. Add a sample-size/power planning tool with explicit effect-size assumptions.
3. Add paired and blocked designs only after writing and testing their statistical specifications.
4. Add a reproducibility manifest and reviewer notes before any public experiment registry.
5. Consider optional cloud sync only after a separate security and consent design review.

## Honesty boundary

A useful interface or an elegant chart is not an invention claim. ProofLab V1 is a working research workflow prototype. Its originality, scientific validity and impact remain unproven and must be evaluated through comparison, review and real experiments.
