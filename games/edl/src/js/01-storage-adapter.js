
const EDL_WATCH_CHILD=window!==window.top&&window.name==='edl-spectator-v1'&&document.URL==='about:srcdoc';
const EDL_WATCH_MEMORY=new Map();
function edlStorage(){return EDL_WATCH_CHILD?{
 getItem:key=>EDL_WATCH_MEMORY.get(String(key))??null,
 setItem:(key,value)=>{EDL_WATCH_MEMORY.set(String(key),String(value));},
 removeItem:key=>{EDL_WATCH_MEMORY.delete(String(key));}
}:window.localStorage;}
