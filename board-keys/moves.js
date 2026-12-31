/* One worked position, two endpoints. No engine and no network calls. */
const messages = {
 en:[
 'Lower left corner · a1–d4','Where will the rook go?','Compare a3 and b2. Both moves leave Black without an escape. Which one gives check?',
 'Tab to the board. Select the rook with Enter. Use the arrow keys to reach one of the rings, then press Enter again. Escape cancels an active selection and returns to b3.',
 'K is the white king. R is the white rook. The lowercase k is the black king.',
 'Reset','Greyscale','Choose the white rook on b3.','Rook selected. Choose a3 or b2.','Only the two marked moves are part of this exercise.',
 'Ra3 is checkmate. The rook attacks a1 and covers a2.','Rb2 is stalemate. The king on a1 is safe and cannot move.',
 'white king','white rook','black king','empty','selected','offered destination','last origin','in check','Position reset. The rook is on b3.','Selection cancelled. The rook is on b3.'
 ],
 de:[
 'Linke untere Ecke · a1–d4','Wohin zieht der Turm?','Vergleiche a3 und b2. Nach beiden Zügen hat der schwarze König kein Fluchtfeld. Welcher Zug gibt Schach?',
 'Gehe mit der Tabulatortaste zum Brett. Wähle den Turm mit der Eingabetaste aus. Gehe mit den Pfeiltasten zu einem der Ringe und drücke erneut die Eingabetaste. Mit Esc hebst du die Auswahl auf und kehrst nach b3 zurück.',
 'K steht für den weißen König, R für den weißen Turm und das kleine k für den schwarzen König.',
 'Zurücksetzen','Graustufen','Wähle den weißen Turm auf b3.','Turm ausgewählt. Wähle a3 oder b2.','Hier üben wir nur die beiden markierten Züge.',
 'Ta3 setzt matt. Der Turm greift a1 an und deckt a2.','Tb2 führt zum Patt. Der König auf a1 steht nicht im Schach und kann nicht ziehen.',
 'weißer König','weißer Turm','schwarzer König','leer','ausgewählt','mögliches Zielfeld','letztes Ausgangsfeld','im Schach','Stellung zurückgesetzt. Der Turm steht auf b3.','Auswahl aufgehoben. Der Turm steht auf b3.'
 ],
 fr:[
 'Coin inférieur gauche · a1–d4','Où jouer la tour ?','Comparez a3 et b2. Dans les deux cas, le roi noir ne peut plus bouger. Quel coup donne échec ?',
 'Utilisez Tab pour atteindre l’échiquier. Sélectionnez la tour avec Entrée. Rejoignez un cercle avec les flèches, puis appuyez à nouveau sur Entrée. Échap annule la sélection et vous ramène en b3.',
 'K désigne le roi blanc, R la tour blanche et le k minuscule le roi noir.',
 'Recommencer','Niveaux de gris','Choisissez la tour blanche en b3.','Tour sélectionnée. Choisissez a3 ou b2.','Seuls les deux coups indiqués font partie de cet exercice.',
 'Ta3 fait mat. La tour attaque a1 et contrôle a2.','Tb2 donne pat. Le roi en a1 n’est pas en échec et ne peut pas bouger.',
 'roi blanc','tour blanche','roi noir','case vide','sélection','destination proposée','case de départ du dernier coup','en échec','Position rétablie. La tour est en b3.','Sélection annulée. La tour est en b3.'
 ],
 ar:[
 'الزاوية السفلية اليسرى · ⁦a1–d4⁩','إلى أين يتحرك الرخ؟','قارن بين ⁦a3⁩ و⁦b2⁩. في الحالتين لا يجد الملك الأسود مربعًا يهرب إليه. أي النقْلتين تهدد الملك؟',
 'استخدم مفتاح Tab للوصول إلى الرقعة. اختر الرخ بمفتاح Enter، ثم انتقل بالأسهم إلى إحدى الدائرتين واضغط Enter مرة أخرى. يلغي مفتاح Esc الاختيار ويعيدك إلى ⁦b3⁩.',
 'يرمز ⁦K⁩ إلى الملك الأبيض، و⁦R⁩ إلى الرخ الأبيض، و⁦k⁩ الصغير إلى الملك الأسود.',
 'إعادة الضبط','تدرج رمادي','اختر الرخ الأبيض على ⁦b3⁩.','اخترت الرخ. انتقل إلى ⁦a3⁩ أو ⁦b2⁩.','يقتصر التمرين على النقْلتين المحددتين.',
 'النقلة إلى ⁦a3⁩ كش مات. يهاجم الرخ ⁦a1⁩ ويسيطر على ⁦a2⁩.','النقلة إلى ⁦b2⁩ تعادل بالخنق. الملك على ⁦a1⁩ غير مهدد ولا يستطيع التحرك.',
 'الملك الأبيض','الرخ الأبيض','الملك الأسود','فارغ','محدد','وجهة مقترحة','مربع الانطلاق السابق','تحت التهديد','عادت القطع إلى وضع البداية. الرخ على ⁦b3⁩.','أُلغي الاختيار. الرخ على ⁦b3⁩.'
 ]
}
const node = id=> document.getElementById(id)
const grid = node('grid'), lang = node('lang'), cells = new Map()
const files='abcd'
let focusSquare='b3',selected=false,end='',statusCode=7
function show(){
 const words=messages[lang.value]
 for(const [key,button] of cells){
  const who = key==='a1'?14:key==='c1'?12:key===(end||'b3')?13:15
  const mark = end==='a3'&&key==='a1'?19:end&&key==='b3'?18:selected&&key==='b3'?16:selected&&['a3','b2'].includes(key)?17:0
  const state = ({16:'selected',17:'target',18:'last',19:'check'})[mark]||''
  const x=files.indexOf(key[0]),y=Number(key[1])
  button.className='square '+((x+y)%2?'dark ':'light ')+state
  button.textContent=({12:'K',13:'R',14:'k'})[who]||' '
  button.setAttribute('aria-label',[key,words[who],mark?words[mark]:''].filter(Boolean).join(', '))
  button.tabIndex=key===focusSquare?0:-1
 }
 if(node('status').textContent!==words[statusCode])node('status').textContent=words[statusCode]
}
function go(key){
 if(!cells.has(key))return
 focusSquare=key
 show()
 cells.get(key).focus({preventScroll:true})
 const move=node('move')
 if(move.getBoundingClientRect().height<=window.innerHeight)move.scrollIntoView({block:'nearest'})
 else cells.get(key).scrollIntoView({block:'nearest'})
}
function choose(key){
 if(end){go(key);return}
 if(key==='b3'){
   selected=!selected
   statusCode=selected?8:21
 }else if(selected&&['a3','b2'].includes(key)){
   selected=false
   end=key
   statusCode=key==='a3'?10:11
 }else statusCode=selected?9:7
 go(key)
}
for(let y=4;y>0;y--){
 const row=document.createElement('div')
 row.setAttribute('role','row')
 row.className='row'
 grid.append(row)
 for(let x=0;x<4;x++){
  const key=files[x]+y
  const cell=document.createElement('div')
  cell.className='cell'
  cell.setAttribute('role','gridcell')
  row.append(cell)
  const button=document.createElement('button')
  button.type='button'
  button.dataset.square=key
  button.onclick=()=>choose(key)
  button.onkeydown=event=>{
   if(event.metaKey||event.ctrlKey||event.altKey)return
   if(event.key==='Escape'){
     if(selected){
      event.preventDefault()
      selected=false
      statusCode=21
      go('b3')
     }
     return
   }
   const moves={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}
   const step=moves[event.key]
   if(!step)return
   event.preventDefault()
   const f=x+step[0],r=y+step[1]
   if(f>=0&&f<4&&r>=1&&r<=4)go(files[f]+r)
  }
  cells.set(key,button)
  cell.append(button)
  for(const [condition,caption,kind] of [[x===0,y,'rank'],[y===1,files[x],'file']]){
   if(!condition)continue
   const label=document.createElement('span')
   label.setAttribute('aria-hidden','true')
   label.className=kind
   label.textContent=caption
   cell.append(label)
  }
 }
}
function translate(){
 const words=messages[lang.value]
 const exercise=node('exercise')
 exercise.dir=lang.value==='ar'?'rtl':'ltr'
 exercise.lang=lang.value
 exercise.setAttribute('aria-label',words[1])
 grid.setAttribute('aria-label',words[0])
 for(const [i,id] of ['counter','question','prompt','keys','pieces','restart','grey'].entries()) node(id).textContent=words[i]
 show()
}
lang.onchange=translate
node('restart').onclick=()=>{end='';selected=false;statusCode=20;go('b3')}
node('grey').onclick=()=>node('grey').setAttribute('aria-pressed',String(node('exercise').classList.toggle('grey')))
translate()
node('vision').onchange=event=>node('samples').style.filter=event.target.value
