# 026 — Publish Perche to Azure on every push to main

**Status:** Completed · **Type:** Slice · **Journey:** n/a · **Effort:** 0.25 days

## Goal

Publish the [private interview](../project-brief.md) at https://perche.dev whenever main changes.

## Dependencies

None.

## Definition of done

- [x] Use the deployment token for swa-perche from GitHub Actions secrets.
- [x] Publish only the web directory on pushes to main, with no build, test or verification steps.
