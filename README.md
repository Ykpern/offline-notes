# Offline Notes

[![Tests](https://github.com/Ykpern/offline-notes/actions/workflows/tests.yml/badge.svg)](https://github.com/Ykpern/offline-notes/actions/workflows/tests.yml)

An offline note collection benefits from simple search that remains responsive without a cloud account. This tool demonstrates local note updates and a term-based index.

## How it works

The repository stores notes and supports updates and text search. The note report summarizes content and term frequencies. The index builds a map from tokens to note postings and counts query-term occurrences to rank matching IDs.

### Inverted note index and ranked search

The index maps tokens to note IDs with term frequencies, then computes query scores using posting lists rather than scanning the full text for each term.

```mermaid
flowchart LR
    A["Stored note titles and bodies"] --> B["Tokenize text"]
    B --> C["Build term to note-frequency postings"]
    Q["Search query"] --> D["Tokenize and deduplicate terms"]
    D --> E["Look up posting list for each query term"]
    C --> E
    E --> F{"Matching postings exist?"}
    F -->|No| G["No score contribution"]
    F -->|Yes| H["Add token frequency to matching note ID"]
    G --> I["Collect ranked matches"]
    H --> I
    I --> J["Sort by score and stable ID"]
    J --> K["Index size and search results"]
```

## Getting started

**Requirements:** Node.js 22 and a modern browser. The repository has no third-party package installation step.

```sh
git clone https://github.com/Ykpern/offline-notes.git
cd offline-notes
```

Start the local preview server:

```sh
node preview_server.js 8000
```

Visit <http://127.0.0.1:8000>. Use the application controls or sample data as appropriate, select **Generate report** in the reporting panel and export the report as JSON. Generate a second report to inspect field-level changes.

The reporting function can also run directly against the fixture without a browser:

```sh
node -e "const {analyze}=require('./note_search_report.js'); console.log(JSON.stringify(analyze(require('./examples/scenario.json')),null,2))"
```

## Input and sample results

`notes` contains IDs, title and body; `query` is the text search input.

| Field | Shape in the fixture |
| --- | --- |
| `notes` | array (2 items; object) |
| `query` | string |

The shipped input in `examples/scenario.json` is reproduced below.

```json
{
  "notes": [
    {
      "id": "1",
      "title": "Python",
      "body": "python testing code"
    },
    {
      "id": "2",
      "title": "Cloud",
      "body": "deployment"
    }
  ],
  "query": "python"
}
```

### What to look for in the report

The values below come from an actual local run of the shipped fixture. Arrays and long objects are summarized where necessary; the full command output contains every field. Timings, random IDs or platform-dependent measurements can vary.

| Result field | Meaning | Sample result |
| --- | --- | --- |
| `noteCount` | Number of notes in fixture | `2` |
| `engineeringAnalysis.indexedTerms` | Distinct indexed tokens | `5` |
| `engineeringAnalysis.matches` | Ranked note IDs and scores | `[{"id": "1", "score": 2}]` |

The `engineeringAnalysis` section comes from `inverted_note_index.js`. It uses the assumptions described in the implementation notes above.

### Experiment

Create two notes containing a query term with different frequencies; compare ranking in the report.

## Repository map

| File or directory | Responsibility |
| --- | --- |
| [`note_repository.js`](note_repository.js) | Store and filter notes. |
| [`note_search_report.js`](note_search_report.js) | Parse the current scenario and assemble the primary and independent reports. |
| [`inverted_note_index.js`](inverted_note_index.js) | Build term posting index. |
| [`examples/scenario.json`](examples/scenario.json) | Reproducible input used by the report and tests. |
| `index.html` / `style.css` | Browser interface and responsive styling. |
| `report_history.js` | Bounded in-memory report snapshots and field-level diff. |
| `preview_server.js` | Loopback preview with a static asset allowlist and health endpoint. |
| `test_*` | Standalone core tests plus scenario, analysis and integration verification. |
| `.github/workflows/tests.yml` | CI commands for the repository. |

## Preview and report history

The preview server binds to loopback and serves a fixed set of application files. `GET /api/health` provides a simple local health response. The application runs in the browser, where the reporter keeps a bounded history of up to ten snapshots in memory and computes added, removed or changed fields (including numeric deltas). The history is discarded on page reload.

## Tests

Core checks: Create, update, search, deduplication and missing title/body checks.

The scenario and `inverted_note_index.js` tests check sample-specific behavior, the merged report and preservation of the input. The report-controller test uses a minimal DOM adapter, while the preview-server test makes real loopback HTTP requests. Report-history tests verify snapshots and field differences.

A regression check from [`test_inverted_note_index.js`](test_inverted_note_index.js) pins the following sample expectations (excerpt):

```javascript
assert.equal(result.matches[0].id,"1");
assert.equal(result.matches[0].score,2);
```

Run the same standalone test scripts configured in GitHub Actions:

```sh
node test_note_repository.js
node test_note_search_report.js
node test_ui.js
node test_inverted_note_index.js
node test_preview_server.js
node test_report_history.js
```

## Scope and trade-offs

There is no cloud sync, encryption or semantic search. Local storage can be lost if browser data is removed.

A natural next step would be to add import/export, storage migrations and offline service-worker support when hosted.
