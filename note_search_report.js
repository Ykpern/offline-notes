function tokens(text){return text.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];}
function baseAnalyze({notes,query}){
  const q=new Set(tokens(query)),terms=new Map();let words=0;
  const rows=notes.map(n=>{
    const all=tokens(n.title+" "+n.body);words+=all.length;
    let score=0;for(const t of all){terms.set(t,(terms.get(t)||0)+1);if(q.has(t))score++;}
    return {id:n.id,title:n.title,wordCount:all.length,score,snippet:n.body.slice(0,120)};
  });
  rows.sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title));
  return {noteCount:rows.length,totalWords:words,results:q.size?rows.filter(r=>r.score>0):rows,commonTerms:[...terms.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,10)};
}
function analyze(data) {
  const inspect = typeof module !== "undefined" ? require("./inverted_note_index.js").inspect : globalThis.projectInsight;
  return {...baseAnalyze(data), engineeringAnalysis: inspect(data)};
}
function readData(){return {notes:JSON.parse(localStorage.getItem("ep-notes-v1")||"[]"),query:document.getElementById("advanced-value").value};}

if(typeof module!=="undefined") module.exports={analyze};
if(typeof document!=="undefined"){
  const output=document.getElementById("advanced-report");
  const status=document.getElementById("advanced-status");
  const generate=document.getElementById("advanced-run");
  const download=document.getElementById("advanced-export");
  const history = typeof globalThis.ReportHistory === "function" ? new globalThis.ReportHistory() : null;
  let report=null;
  generate.addEventListener("click",()=>{
    try{
      report=analyze(readData());
      output.textContent=JSON.stringify(report,null,2);
      if (history) {
        history.record(report);
        document.getElementById("report-changes").textContent=history.entries.length<2?"Generate another report to compare.":JSON.stringify(history.latestChanges(),null,2);
      }
      status.textContent="Report generated locally.";
      download.disabled=false;
    }catch(error){
      status.textContent=error.message;
      output.textContent="";
      report=null;
      download.disabled=true;
    }
  });
  download.addEventListener("click",()=>{
    if(!report)return;
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"}));
    const link=document.createElement("a");
    link.href=url;
    link.download="analysis-report.json";
    link.click();
    URL.revokeObjectURL(url);
  });
}
