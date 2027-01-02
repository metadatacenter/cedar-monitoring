# CEDAR Monitoring

[![CI](https://github.com/metadatacenter/cedar-monitoring/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/metadatacenter/cedar-monitoring/actions/workflows/ci.yml)

CEDAR Monitoring is the Angular frontend application for inspecting CEDAR microservice health,
operational diagnostics, and application logs. It runs on port 4300 in local development. General
CEDAR documentation is at [metadatacenter.org](https://metadatacenter.org/) and
[CEDAR Documentation](https://metadatacenter.readthedocs.io/en/latest/).

## Repository Layout

- `cedar-monitoring-src/` — Angular application source (edit and build here)
- `cedar-monitoring-dist/` — Built distribution package populated by releases
- `browser/` — Playwright browser, accessibility, and layout-resilience tests

## Development

Use the Node version pinned in CEDAR's toolchain manifest (currently Node 26.15.1). From a
configured CEDAR workspace, build, check, and run the frontend stack with `cedarcli`:

```bash
cedarcli build frontends
cedarcli test frontends
```

To work on this application directly, navigate to `cedar-monitoring-src`:

```bash
cd cedar-monitoring-src
npm ci --legacy-peer-deps
ng serve            # http://localhost:4300/
ng build            # outputs to dist/
ng test             # Vitest unit tests in headless Chromium
```

See [`cedar-monitoring-src/README.md`](cedar-monitoring-src/README.md) for browser, accessibility,
and layout-resilience test details. Setup, toolchain, and reactor instructions are maintained in the
[CEDAR frontend runbook](https://github.com/metadatacenter/cedar-development/blob/develop/ops/FRONTEND-RUNBOOK.md).

## Questions

If you have questions about this repository, please subscribe to the
[CEDAR Developer Support mailing list](https://mailman.stanford.edu/mailman/listinfo/cedar-developers).
After subscribing, send messages to cedar-developers at lists.stanford.edu.
