const ITEMS=[["A", "Apfel"], ["B", "Banane"], ["C", "Cola"], ["D", "Döner"], ["E", "Ei"], ["F", "Fisch"], ["G", "Gurke"], ["H", "Honig"], ["I", "Kiwi"], ["J", "Joghurt"], ["K", "Käse"], ["L", "Limonade"], ["M", "Müsli"], ["N", "Nudeln"], ["O", "Öl"], ["P", "Pfirsich"], ["Q", "Quark"], ["R", "Reis"], ["S", "Salat"], ["T", "Tee"], ["U", "Butter"], ["V", "Vollkornbrot"], ["W", "Wasser"], ["X", "Mix"], ["Y", "Curry"], ["Z", "Zucker"]];
const PHOTOS={"A":"images/A.jpg","B":"images/B.jpg","C":"images/C.jpg","D":"images/D.jpg","E":"images/E.jpg","F":"images/F.jpg","G":"images/G.jpg","H":"images/H.jpg","I":"images/I.jpg","J":"images/J.jpg","K":"images/K.jpg","L":"images/L.jpg","M":"images/M.jpg","N":"images/N.jpg","O":"images/O.jpg","P":"images/P.jpg","Q":"images/Q.jpg","R":"images/R.jpg","S":"images/S.jpg","T":"images/T.jpg","U":"images/U.jpg","V":"images/V.jpg","W":"images/W.jpg","X":"images/X.jpg","Y":"images/Y.jpg","Z":"images/Z.jpg"};
const SPECIAL=new Set(['I','U','X','Y']);
let index=0,marks=Array(26).fill(''),duration=180,left=180,timer=null,running=false,revealed=false,gameStarted=false;
let queue=Array.from({length:26},(_,i)=>i),position=0,round=1,advanceTimeout=null;
const $=id=>document.getElementById(id);
function drawRing(){
 const svg=$('ring');svg.innerHTML='';
 ITEMS.forEach(([letter],i)=>{
  const a=(-90+i*360/26)*Math.PI/180,x=180+145*Math.cos(a),y=180+145*Math.sin(a);
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');
  g.setAttribute('class','letter '+(i===index?'active ':'')+(marks[i]||''));
  const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',13);
  const t=document.createElementNS('http://www.w3.org/2000/svg','text');t.setAttribute('x',x);t.setAttribute('y',y+1);t.textContent=letter;
  g.append(c,t);svg.append(g);
 });
}
function render(){
 const [letter,word]=ITEMS[index];
 $('prompt').textContent=(SPECIAL.has(letter)?'Enthält ':'Beginnt mit ')+letter;
 if(gameStarted){$('photo').src=PHOTOS[letter];$('photo').alt='Foto: '+word;}else{$('photo').removeAttribute('src');$('photo').alt='';}
 $('answer').textContent=revealed?word:'';
 $('position').textContent='Runde '+round+' · '+(position+1)+' / '+queue.length;
 $('message').textContent=revealed?'Das Wort ist: '+word:'Sieh dir das Bild an und sage das Wort laut.';
 $('ok').textContent=marks.filter(x=>x==='correct').length;
 $('no').textContent=marks.filter(x=>x==='wrong').length;
 $('skip').textContent=marks.filter(x=>x==='skipped').length;
 const alreadyAnswered=marks[index]==='correct'||marks[index]==='wrong';
 $('right').disabled=alreadyAnswered;$('wrong').disabled=alreadyAnswered;$('next').disabled=alreadyAnswered;
 drawRing();
}
function updateClock(){$('clock').textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0')}
function stopTimer(){if(timer)clearInterval(timer);timer=null;running=false}
function finish(){
 stopTimer();
 if(advanceTimeout){clearTimeout(advanceTimeout);advanceTimeout=null}
 $('finish').style.display='block';
 const pending=marks.filter(x=>x==='skipped').length;
 $('result').textContent=`Richtig: ${marks.filter(x=>x==='correct').length} · Falsch: ${marks.filter(x=>x==='wrong').length} · Noch offen: ${pending}`;
 $('start').disabled=true;$('start').textContent='Beendet';
}
function advance(){
 advanceTimeout=null;
 position++;
 if(position<queue.length){
  index=queue[position];
  // A skipped word becomes active again when its next turn begins.
  if(marks[index]==='skipped')marks[index]='';
  revealed=false;render();return;
 }
 const pending=marks.map((mark,i)=>mark==='skipped'?i:-1).filter(i=>i!==-1);
 if(pending.length){
  queue=pending;position=0;round++;index=queue[0];
  marks[index]='';revealed=false;render();
  $('message').textContent='Neue Runde! Wiederhole die Wörter, die noch offen sind.';
 }else finish();
}
function mark(kind){
 if(marks[index]==='correct'||marks[index]==='wrong')return;
 marks[index]=kind;revealed=kind!=='skipped';render();
 $('message').textContent=kind==='correct'?'Sehr gut!':kind==='wrong'?'Weiter üben!':'Übersprungen!';
 if(advanceTimeout)clearTimeout(advanceTimeout);
 advanceTimeout=setTimeout(advance,650);
}
function reset(){
 stopTimer();
 if(advanceTimeout){clearTimeout(advanceTimeout);advanceTimeout=null}
 index=0;marks=Array(26).fill('');left=duration;revealed=false;
 queue=Array.from({length:26},(_,i)=>i);position=0;round=1;
 $('finish').style.display='none';$('start').disabled=false;$('start').textContent='Start';updateClock();render();
}
function start(){
 if(running)return;
 gameStarted=true;document.body.classList.add('playing');render();
 if($('finish').style.display==='block')reset();
 running=true;$('start').textContent='Läuft…';
 timer=setInterval(()=>{left--;updateClock();if(left<=0){finish();$('message').textContent='Die Zeit ist um!'}},1000);
}
$('welcomeStart').addEventListener('click',start);
$('right').addEventListener('click',()=>mark('correct'));
$('wrong').addEventListener('click',()=>mark('wrong'));
$('next').addEventListener('click',()=>mark('skipped'));
$('start').addEventListener('click',start);$('reset').addEventListener('click',reset);$('again').addEventListener('click',reset);
$('settingsBtn').addEventListener('click',()=>{$('settings').style.display=$('settings').style.display==='flex'?'none':'flex'});
$('apply').addEventListener('click',()=>{duration=Number($('limit').value);reset();$('settings').style.display='none'});
updateClock();render();
