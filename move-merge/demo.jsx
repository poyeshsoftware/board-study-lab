import React,{useState,useMemo} from 'react';
import {createRoot} from 'react-dom/client';
import {ReactFlow,Background,MarkerType} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {compare,examples} from './compare.mjs';

const status=r=>r.joined?'Rejoined':r.same?'Together':!r.A?'B only':!r.B?'A only':'Apart';
function graph(rows,at){
  const nodes=[],edges=[];
  const from=Math.max(0,Math.min(rows.length-7,at-3));
  let prev={};
  for(const r of rows.slice(from,from+7)){
    const current={};
    for(const side of ['A','B']){
      if(!r[side])continue;
      const id=r.i+(r.same?'X':side);
      current[side]=id;
      if(!r.same||side==='A'){
        const caption=r.same&&r.A.san!==r.B.san?r.A.san+' / '+r.B.san:r[side].san;
        const label=r.i+' · '+(r.same?'A+B':side)+' · '+caption;
        nodes.push({id,data:{label,i:r.i},position:{x:r.same?104:side==='A'?0:208,y:(r.i-from)*72},style:{width:181,borderRadius:12,border:r.i===at?'3px solid #152f42':'1px solid #53707c',color:'#102936',background:r.same?'#bcebe1':side==='A'?'#ffdeae':'#d8e6ff'}});
      }
      if(prev[side]&&!(r.same&&side==='B'&&prev.A===prev.B)){
        const hue=side==='A'?'#945419':'#2e5e9d';
        edges.push({id:side+r.i,source:prev[side],target:id,type:'straight',style:{stroke:hue,strokeWidth:2},markerEnd:{type:MarkerType.ArrowClosed,color:hue}});
      }
    }
    prev=current;
  }
  return {nodes,edges,from};
}
function Viewer(){
 const chart=React.useRef(null);
 const [size,resize]=useState('');
 React.useLayoutEffect(()=>{
   if(!chart.current)return;
   const node=chart.current;
   const observer=new ResizeObserver(([entry])=>{
     const {width,height}=entry.contentRect;
     resize(width+'x'+height);
   });
   observer.observe(node);
   return ()=>observer.disconnect();
 });
 const [inputs,setInputs]=useState(examples);
 const [rows,setRows]=useState(()=>compare(...examples));
 const [at,select]=useState(4),[error,fail]=useState('');
 const r=rows[at];
 const {nodes,edges,from}=useMemo(()=>graph(rows,at),[rows,at]);
 function load(source){
   try{
     const result=compare(...source);setRows(result);
     select(result.find(x=>x.joined)?.i??result.find(x=>!x.same)?.i??0);fail('');
   }catch(e){fail(e.message)}
 }
 return <><div className="pair">{['A','B'].map((side,i)=><label key={side}><b>Line {side}</b><textarea value={inputs[i]} spellCheck={false} onChange={e=>{const v=[...inputs];v[i]=e.target.value;setInputs(v);fail('Edited. Choose Compare to update the result.')}}/></label>)}</div>
 <nav><button className="main" onClick={()=>load(inputs)}>Compare</button><button onClick={()=>{setInputs(examples);load(examples)}}>Restore example</button></nav>
 <p id="notice" role="alert">{error}</p>
 {!error&&<><p>First difference <b>{rows.find(x=>!x.same)?.i??'none'}</b> · First reunion <b>{rows.find(x=>x.joined)?.i??'none'}</b>. Click a node to inspect it. The view shows up to seven steps.</p>
 <nav aria-label="Inspect a position"><button disabled={at===0} onClick={()=>select(at-1)}>Previous</button><input aria-label="Half-move" type="range" min="0" max={rows.length-1} value={at} onChange={e=>select(+e.target.value)}/><button disabled={at===rows.length-1} onClick={()=>select(at+1)}>Next</button></nav>
 <div ref={chart} className="chart"><ReactFlow key={size+":"+from+':'+rows.length+':'+rows.map(v=>Number(v.same)).join('')} nodes={nodes} edges={edges} fitView fitViewOptions={{padding:.08,maxZoom:1.15}} nodesDraggable={false} nodesConnectable={false} panOnDrag={false} zoomOnScroll={false} zoomOnDoubleClick={false} onNodeClick={(_,v)=>select(v.data.i)}><Background gap={24}/></ReactFlow></div>
 <div className="box" aria-live="polite"><b>Step {at} of {rows.length-1} · {status(r)}</b>{['A','B'].map(k=><p key={k}>{k} · {r[k]?<><b>{r[k].san}</b><br/><code>{r[k].fen}</code></>:'Line ended'}</p>)}</div>
 <details><summary>Read the entire comparison as a table</summary><table><thead><tr><th>Step</th><th>A</th><th>B</th><th>Position</th></tr></thead><tbody>{rows.map(x=><tr key={x.i}><td>{x.i}</td><td>{x.A?.san??'—'}</td><td>{x.B?.san??'—'}</td><td>{status(x)}</td></tr>)}</tbody></table></details></>}
 </>;
}
createRoot(document.getElementById('app')).render(<Viewer/>);
