# Offline Notes

Create, edit, search and delete notes using local browser storage. The app works with no network after its files are available locally.

## Run

Open index.html directly or run `python -m http.server 8000` in this folder and visit http://localhost:8000.

## Test

```sh
node test_note_repository.js
```

Requires a modern browser. No dependencies, external services or account needed. Browser data may be deleted if local storage is cleared.

## Design and implementation

**Domain:** Local document CRUD

Insert or update notes by identifier, rank latest edits first, and filter titles/body text using a case-insensitive query.

## Data contract and behavior

A note contains id, title and body. Content is rendered as text to avoid interpreting user markup.

## Repository structure

| File | Responsibility |
|---|---|
| note_repository.js | Core implementation and application entry point |
| index.html / style.css | Responsive interface |
| test_note_repository.js | Automated functional checks |
| .github/workflows/tests.yml | GitHub Actions workflow |

## Test coverage

Create, update, search, deduplication and missing title/body checks.

The test suite runs locally without third-party dependencies or production credentials. Continuous integration executes the same project-level test command.

## Engineering trade-offs and next steps

This repository is a self-contained implementation prototype. For a larger or production deployment: Add import/export, storage migrations and offline service-worker support when hosted.

## Advanced reporting dashboard

Rank notes by keyword frequency, identify frequent terms, produce matched snippets, and report library size.

The additional report panel reads the application's current local state, processes it through an independent data analysis module, and offers an explicit JSON export. No external network requests are required by this feature.

Run both test suites:

    node test_note_repository.js
    node test_note_search_report.js

The advanced logic lives in note_search_report.js, the reproducible input in examples/scenario.json, and the independent verification in test_note_search_report.js.

The browser-side reporting events can additionally be verified with node test_ui.js. This test exercises the report generation and export controls through a minimal DOM adapter; real browser/device compatibility still requires manual testing.

## Domain-specific architecture

**Token-based inverted index and term-ranked note search.** The independent `inverted_note_index.js` analysis runs on the browser's current state and on the sample fixture, with results included under `engineeringAnalysis` in the reporting panel. No external services or dependencies are needed.

| Module | Responsibility |
|---|---|
| `note_repository.js` | Domain model and interactive application |
| `note_search_report.js` | JSON reporting and export orchestration |
| `inverted_note_index.js` | Token-based inverted index and term-ranked note search |
| `test_note_repository.js`, `test_note_search_report.js` | Core and report checks |
| `test_inverted_note_index.js` | Domain behavior, integration and input immutability |
| `test_ui.js` | Browser report-controller verification |

Run the new analysis suite with `node test_inverted_note_index.js`. The report panel exercises the same function directly in the browser.

## Local preview and report comparisons

Run `node preview_server.js 8000` and open http://127.0.0.1:8000. The loopback preview server serves an explicit asset allowlist and a health endpoint; it does not expose the repository directory. Report generation also maintains an in-memory, bounded history in `report_history.js`. Generate two reports to inspect added, removed and changed fields, including numerical deltas. The history is discarded on reload. `test_preview_server.js` exercises real HTTP requests and `test_report_history.js` verifies snapshot and diff behavior.
