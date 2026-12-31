// MIT · Poyesh Software
import {Chess} from 'chess.js';
export const examples = ['1. d4 Nf6 2. Nf3 d5 3. c4 e6 *','1. Nf3 d5 2. d4 Nf6 3. g3 e6 *'];
function parse(text) {
  if(typeof text !== 'string'||text.length>64000)throw Error('Use one game of at most 64,000 characters.');
  // Reject side lines rather than silently discarding them. Header fields
  // and ordinary PGN comments can legitimately include parentheses.
  const clean=text.replace(/^\s*\[.*\]\s*$/gm,'').replace(/\{[^}]*\}/g,'').replace(/;[^\n]*/g,'');
  if(/[()]/.test(clean))throw Error('Select one line first. Side variations in parentheses are not compared.');
  if((clean.match(/(?:^|\s)(?:1-0|0-1|1\/2-1\/2|\*)(?=\s|$)/g)||[]).length>1)
    throw Error('Use one game per box.');
  if(clean.trim().split(/\s+/).length>2200)throw Error('Shorten this line to at most 512 half-moves.');
  const c=new Chess();
  try{c.loadPgn(text,{strict:true})}catch{throw Error('Could not read the moves. Check move notation, starting position and legality.')}
  const tags=c.getHeaders();
  const fenTags=Object.keys(tags).filter(k=>k.toLowerCase()==='fen');
  const setupTags=Object.keys(tags).filter(k=>k.toLowerCase()==='setup');
  if(fenTags.length||setupTags.length){
    if(fenTags.length===0&&tags.SetUp==='0'&&setupTags.length===1){ /* ordinary start */ }
    else if(fenTags.length!==1||setupTags.length!==1||!tags.FEN||tags.SetUp!=='1')
      throw Error('A custom start needs both [SetUp "1"] and [FEN "..."] with the exact capitalisation.');
  }
  const moves=c.history({verbose:true});
  if(!moves.length||moves.length>512)throw Error('Use between 1 and 512 half-moves in each line.');
  return [{fen:moves[0].before,san:'Start'},...moves.map(m=>({fen:m.after,san:m.san}))];
}
const key=m=>m?.fen.split(' ').slice(0,4).join(' ');
export function compare(first,second) {
  const [a,b]=[first,second].map((s,i)=>{try{return parse(s)}catch(e){throw Error((i?'B':'A')+' · '+e.message)}});
  if(key(a[0])!==key(b[0]))throw Error('These lines begin from different positions. Start from the same board, turn and rights.');
  return Array.from({length:Math.max(a.length,b.length)},(_,i)=>{
    const A=a[i],B=b[i],same=!!A&&!!B&&key(A)===key(B);
    const joined=i>0&&same&&key(a[i-1])!==key(b[i-1]);
    return {i,A,B,same,joined};
  });
}
