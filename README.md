# Offline Notes

Create, edit, search and delete notes using local browser storage. The app works with no network after its files are available locally.

## Run

Open index.html directly or run `python -m http.server 8000` in this folder and visit http://localhost:8000.

## Test

```sh
node test_app.js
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
| app.js | Core implementation and application entry point |
| index.html / style.css | Responsive interface |
| test_app.js | Automated functional checks |
| .github/workflows/tests.yml | GitHub Actions workflow |

## Test coverage

Create, update, search, deduplication and missing title/body checks.

The test suite runs locally without third-party dependencies or production credentials. Continuous integration executes the same project-level test command.

## Engineering trade-offs and next steps

This repository is a self-contained implementation prototype. For a larger or production deployment: Add import/export, storage migrations and offline service-worker support when hosted.
