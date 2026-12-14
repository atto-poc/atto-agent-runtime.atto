// Abstract two-operation linearizability checker, not real runtime concurrency evidence.
function linearizability(){
  // Abstract one admitted generation, two overlapping operations; real-time
  // precedence from invocation/response positions, no actual threads here.
  const ops=["finish","cancel"],tickets=[0,1,2];
  function sequential(order,calls){
    let active=true,completed=0;
    for(const i of order){const c=calls[i];const ok=active&&c.ticket===1;if(ok){active=false;if(c.op==="finish")completed++;}
      if(c.ok!==ok)return false;
    }
    return completed<=1;
  }
  function admits(calls){
    return [[0,1],[1,0]].some(order=>!(calls[order[1]].end<calls[order[0]].start)&&sequential(order,calls));
  }
  const schedules=[[0,1,2,3],[0,2,1,3],[0,3,1,2],[1,2,0,3],[1,3,0,2],[2,3,0,1]];
  let checked=0,accepted=0,rejected=0,mutants=0;
  for(const a of ops)for(const b of ops)for(const ta of tickets)for(const tb of tickets)for(const times of schedules)for(const ra of [false,true])for(const rb of [false,true]){
    const calls=[{op:a,ticket:ta,start:times[0],end:times[1],ok:ra},{op:b,ticket:tb,start:times[2],end:times[3],ok:rb}];
    const mustA=calls[0].end<calls[1].start,mustB=calls[1].end<calls[0].start;
    let expected;
    if(ta!==1&&tb!==1)expected=!ra&&!rb;
    else if(ta!==1)expected=!ra&&rb;
    else if(tb!==1)expected=ra&&!rb;
    else expected=ra!==rb&&(!mustA||ra)&&(!mustB||rb);
    const actual=admits(calls);
    if(actual!==expected)throw Error("linearization mismatch");
    if(actual)accepted++;else rejected++;
    // Broken implementation: both overlapping callers independently read active.
    if(!mustA&&!mustB&&ta===1&&tb===1&&ra&&rb&&!actual)mutants++;
    checked++;
  }
  if(checked!==864||mutants!==16||accepted+rejected!==checked)throw Error("coverage");
  return {checked,accepted,rejected,doubleSuccessWitnesses:mutants};
}
console.log(JSON.stringify(linearizability()));
