// Independent abstract model of current sequential POC bounds; no compiler refinement claim.
function agentLifecycle(){
  const actions=[["begin",0],["begin",1],["begin",2],...["finish","cancel"].flatMap(op=>[-1,0,1,2,3].map(t=>[op,t]))];
  function explore(mutant){
    const init={remaining:2,generation:0,phase:0,completed:0,history:[]},q=[{s:init,trace:[]}],seen=new Set([JSON.stringify(init)]);let edges=0;
    for(let i=0;i<q.length;i++)for(const [op,t] of actions){
      const {s,trace}=q[i],n={...s,history:[...s.history]};
      const expected=op==="begin"?t===1&&s.phase===0&&s.remaining>0:s.phase===1&&t===s.generation;
      const accepted=op==="begin"?t===1&&s.phase===0&&s.remaining>0:s.phase===1&&(t===s.generation||mutant===op);
      if(accepted){
        if(op==="begin"){n.remaining--;n.generation++;n.phase=1;n.history.push("active");}
        else{n.history[n.generation-1]=op;n.phase=0;if(op==="finish")n.completed++;}
      }
      edges++;
      const valid=n.remaining+n.generation===2&&n.generation>=s.generation&&n.generation<=2&&n.history.length===n.generation&&n.history.filter(x=>x==="active").length===n.phase&&n.history.filter(x=>x==="finish").length===n.completed&&n.history.slice(0,-1).every(x=>x!=="active")&&s.history.every((x,j)=>x==="active"||x===n.history[j]);
      if(!valid||accepted!==expected||!expected&&JSON.stringify(n)!==JSON.stringify(s))return {edges,witness:[...trace,[op,t]]};
      const key=JSON.stringify(n);if(!seen.has(key)){seen.add(key);q.push({s:n,trace:[...trace,[op,t]]});}
    }
    return {states:q.length,edges};
  }
  const correct=explore("none"),staleFinish=explore("finish"),staleCancel=explore("cancel");
  if(correct.witness||!staleFinish.witness||!staleCancel.witness||correct.states!==10||correct.edges!==130)throw Error("coverage");
  return {correct,staleFinish,staleCancel};
}
console.log(JSON.stringify(agentLifecycle()));
