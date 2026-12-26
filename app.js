function put(notes,id,title,body){if(!title.trim()||!body.trim())throw Error('Title and note required');return [{id,title:title.trim(),body:body.trim()},...notes.filter(n=>n.id!==id)];}
function search(notes,q){q=q.toLowerCase().trim();return notes.filter(n=>(n.title+' '+n.body).toLowerCase().includes(q));}
if(typeof module!=='undefined')module.exports={put,search};
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id),key='ep-notes-v1';let notes=JSON.parse(localStorage.getItem(key)||'[]'),edit=null;
 function save(){localStorage.setItem(key,JSON.stringify(notes));render();}
 function reset(){edit=null;$('form').reset();$('form-heading').textContent='New note';$('cancel').hidden=true;}
 function render(){$('items').replaceChildren();for(const n of search(notes,$('search').value)){const li=document.createElement('li'),info=document.createElement('div'),title=document.createElement('strong'),body=document.createElement('p'),actions=document.createElement('div'),editBtn=document.createElement('button'),del=document.createElement('button');title.textContent=n.title;body.textContent=n.body;body.className='note-text';info.append(title,body);actions.className='actions';editBtn.textContent='Edit';editBtn.className='secondary';editBtn.onclick=()=>{edit=n.id;$('title').value=n.title;$('body').value=n.body;$('form-heading').textContent='Edit note';$('cancel').hidden=false;$('title').focus();};del.textContent='Delete';del.className='danger';del.onclick=()=>{if(confirm('Delete this note?')){notes=notes.filter(x=>x.id!==n.id);if(edit===n.id)reset();save();}};actions.append(editBtn,del);li.append(info,actions);$('items').append(li);}if(!$('items').children.length)$('items').textContent='No matching notes.';}
 $('search').oninput=render;$('cancel').onclick=reset;$('form').onsubmit=e=>{e.preventDefault();try{notes=put(notes,edit||Date.now()+'-'+Math.random(),$('title').value,$('body').value);reset();save();}catch(err){alert(err.message);}};render();
}
