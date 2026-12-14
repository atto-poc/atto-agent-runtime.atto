// Independent bounded reference model; not compiled Atto or runtime evidence.
function agent(){
  // Abstract two-task agent; ticket ids never reused; completion is at most once.
  const actions=["allowed","denied","cancel","complete0","complete1","complete2","restart"];
  function explore(mutant){
    const q=[{next:0,active:-1,finished:[],cancelled:[],trace:[]}],seen=new Set(["0/-1//"]);let edges=0;
    for(let i=0;i<q.length;i++)for(const a of actions){
      const s=q[i],n={next:s.next,active:s.active,finished:[...s.finished],cancelled:[...s.cancelled]};
      if(a==="allowed"&&n.active===-1&&n.next<2)n.active=n.next++;
      if((a==="cancel"||a==="restart")&&n.active!==-1){n.cancelled.push(n.active);n.active=-1;}
      if(a.startsWith("complete")){
        const ticket=Number(a.slice(8));
        if(n.active!==-1&&(mutant||ticket===n.active)){n.finished.push(ticket);n.active=-1;}
      }
      edges++;const trace=[...s.trace,a];
      const valid=n.next>=s.next&&n.next<=2&&new Set(n.finished).size===n.finished.length&&n.finished.every(t=>t>=0&&t<n.next&&!n.cancelled.includes(t))&&n.cancelled.every(t=>t>=0&&t<n.next)&&n.finished.length+n.cancelled.length+(n.active!==-1?1:0)===n.next;
      if(!valid||a==="denied"&&JSON.stringify(n)!==JSON.stringify({next:s.next,active:s.active,finished:s.finished,cancelled:s.cancelled})||a.startsWith("complete")&&n.finished.length>s.finished.length&&Number(a.slice(8))!==s.active)return {trace,edges};
      const k=[n.next,n.active,n.finished.join(","),n.cancelled.join(",")].join("/");
      if(!seen.has(k)){seen.add(k);q.push({...n,trace});}
    }
    return {states:q.length,edges};
  }
  const good=explore(false),bad=explore(true);if(good.trace||!bad.trace||good.states<10)throw Error("agent invariant or mutation check failed");return {good,bad};
}
console.log(JSON.stringify(agent()));
