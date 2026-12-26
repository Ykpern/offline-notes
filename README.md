# Offline Notes

An offline note collection benefits from simple search that remains responsive without a cloud account. This tool demonstrates local note updates and a term-based index.

[![Tests](https://github.com/Ykpern/offline-notes/actions/workflows/tests.yml/badge.svg)](https://github.com/Ykpern/offline-notes/actions/workflows/tests.yml)

## Run the application

**Runtime:** Node.js 22 and a modern browser; no npm installation required.

```sh
git clone https://github.com/Ykpern/offline-notes.git
cd offline-notes
node preview_server.js 8000
```

Open <http://127.0.0.1:8000>, use the application controls and select **Generate report** in the reporting panel. For a direct terminal run of the sample:

```sh
node -e "const {analyze}=require('./note_search_report.js'); console.log(JSON.stringify(analyze(require('./examples/scenario.json')),null,2))"
```

## Find a note by its indexed text

The sample stores one Python note and one cloud note. The query `python` returns the first with a score of two; the index has five distinct terms.

- Number of notes in fixture: `2` (`noteCount`)
- Distinct indexed tokens: `5` (`engineeringAnalysis.indexedTerms`)
- Ranked note IDs and scores: `[{"id": "1", "score": 2}]` (`engineeringAnalysis.matches`)

Input from [`examples/scenario.json`](examples/scenario.json):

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

`notes` contains IDs, title and body; `query` is the text search input.

## Try it yourself

Create two notes containing a query term with different frequencies; compare ranking in the report.

## Keep text storage and search separable

The repository stores notes and supports updates and text search. The note report summarizes content and term frequencies. The index builds a map from tokens to note postings and counts query-term occurrences to rank matching IDs.

A posting index maps terms to note identifiers and counts. Updating or removing notes must keep the searchable view synchronized; the demonstration does not rely on a remote search engine.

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

## Implementation entry points

- [`note_repository.js`](note_repository.js) — Store and filter notes. Code: `put`, `search`, `initialize`, `reset`.
- [`note_search_report.js`](note_search_report.js) — Search report and export (scenario orchestration). Code: `tokens`, `baseAnalyze`, `analyze`, `readData`.
- [`inverted_note_index.js`](inverted_note_index.js) — Build term posting index. Code: `tokenize`, `inspect`.

## Report snapshots

Generate another report after editing a scenario. [`report_history.js`](report_history.js) compares changed, added and removed fields, including numeric deltas. Ten in-memory snapshots maximum; reload clears them. [`preview_server.js`](preview_server.js) serves [`index.html`](index.html), [`style.css`](style.css) and `GET /api/health`.

## What this prototype does not provide

There is no cloud sync, encryption or semantic search. Local storage can be lost if browser data is removed.

Further work: Add import/export, storage migrations and offline service-worker support when hosted.

## Automated checks

Commands in [GitHub Actions](.github/workflows/tests.yml):

```sh
node test_note_repository.js
node test_note_search_report.js
node test_ui.js
node test_inverted_note_index.js
node test_preview_server.js
node test_report_history.js
```

[`test_inverted_note_index.js`](test_inverted_note_index.js) checks the sample invariants, including:

```javascript
assert.equal(result.matches[0].id,"1");
assert.equal(result.matches[0].score,2);
```

Core checks: Create, update, search, deduplication and missing title/body checks.
