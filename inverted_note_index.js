// Token-based inverted index and term-ranked note search.
(function () {
"use strict";
function tokenize(text) { return String(text).toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]; }
function inspect({notes,query}) {
  const index = new Map();
  for (const note of notes) {
    const terms=tokenize(note.title+" "+note.body);
    for (const word of terms) {
      if (!index.has(word)) index.set(word,new Map());
      const postings=index.get(word);
      postings.set(note.id,(postings.get(note.id)||0)+1);
    }
  }
  const counts=new Map();
  for (const word of new Set(tokenize(query))) {
    for (const [id,frequency] of index.get(word)||[]) counts.set(id,(counts.get(id)||0)+frequency);
  }
  const matches=[...counts].map(([id,score])=>({id,score})).sort((a,b)=>b.score-a.score||String(a.id).localeCompare(String(b.id)));
  return {indexedTerms:index.size, matches};
}
if (typeof module !== "undefined") module.exports = { inspect };
else globalThis.projectInsight = inspect;
})();
