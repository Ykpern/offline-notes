"use strict";

function put(notes, id, title, body) {
  if (!title.trim() || !body.trim()) throw new Error("Title and note required");
  return [{ id, title: title.trim(), body: body.trim() }, ...notes.filter(note => note.id !== id)];
}

function search(notes, query) {
  const term = query.toLowerCase().trim();
  return notes.filter(note => (note.title + " " + note.body).toLowerCase().includes(term));
}

function initialize() {
  const $ = id => document.getElementById(id);
  const key = "ep-notes-v1";
  let notes;
  try { notes = JSON.parse(localStorage.getItem(key) || "[]"); }
  catch { notes = []; }
  if (!Array.isArray(notes)) notes = [];
  let editing = null;

  function reset() {
    editing = null;
    $("form").reset();
    $("form-heading").textContent = "New note";
    $("cancel").hidden = true;
  }

  function save() {
    localStorage.setItem(key, JSON.stringify(notes));
    render();
  }

  function render() {
    $("items").replaceChildren();
    for (const note of search(notes, $("search").value)) {
      const row = document.createElement("li");
      const info = document.createElement("div");
      const heading = document.createElement("strong");
      heading.textContent = note.title;
      const body = document.createElement("p");
      body.textContent = note.body;
      body.className = "note-text";
      info.append(heading, body);
      const actions = document.createElement("div");
      actions.className = "actions";
      const edit = document.createElement("button");
      edit.textContent = "Edit";
      edit.className = "secondary";
      edit.onclick = () => {
        editing = note.id;
        $("title").value = note.title;
        $("body").value = note.body;
        $("form-heading").textContent = "Edit note";
        $("cancel").hidden = false;
        $("title").focus();
      };
      const remove = document.createElement("button");
      remove.textContent = "Delete";
      remove.className = "danger";
      remove.onclick = () => {
        if (confirm("Delete this note?")) {
          notes = notes.filter(item => item.id !== note.id);
          if (editing === note.id) reset();
          save();
        }
      };
      actions.append(edit, remove);
      row.append(info, actions);
      $("items").append(row);
    }
    if (!$("items").children.length) $("items").textContent = "No matching notes.";
  }

  $("search").addEventListener("input", render);
  $("cancel").addEventListener("click", reset);
  $("form").addEventListener("submit", event => {
    event.preventDefault();
    try {
      notes = put(notes, editing || String(Date.now()) + Math.random(), $("title").value, $("body").value);
      reset();
      save();
    } catch (error) { alert(error.message); }
  });
  render();
}

if (typeof module !== "undefined") module.exports = { put, search };
if (typeof document !== "undefined") initialize();
