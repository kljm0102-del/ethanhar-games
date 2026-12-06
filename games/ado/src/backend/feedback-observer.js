const __module9=(()=>{
// A synchronous observer outside the save tree. It never changes rules or RNG.
const listeners=new WeakMap();
function recordFeedback(run,event){listeners.get(run)?.push({...event});}
function withFeedback(run,operation){let previous=listeners.get(run),events=[];listeners.set(run,events);try{return {result:operation(),events};}finally{if(previous)listeners.set(run,previous);else listeners.delete(run);}}

return {recordFeedback,withFeedback};
})();
