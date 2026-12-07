const ITEMS=[["A", "Apfel"], ["B", "Banane"], ["C", "Cola"], ["D", "Döner"], ["E", "Ei"], ["F", "Fisch"], ["G", "Gurke"], ["H", "Honig"], ["I", "Kiwi"], ["J", "Joghurt"], ["K", "Käse"], ["L", "Limonade"], ["M", "Müsli"], ["N", "Nudeln"], ["O", "Öl"], ["P", "Pfirsich"], ["Q", "Quark"], ["R", "Reis"], ["S", "Salat"], ["T", "Tee"], ["U", "Butter"], ["V", "Vollkornbrot"], ["W", "Wasser"], ["X", "Mix"], ["Y", "Curry"], ["Z", "Zucker"]];
const PHOTOS={"A":"images/A.jpg","B":"images/B.jpg","C":"images/C.jpg","D":"images/D.jpg","E":"images/E.jpg","F":"images/F.jpg","G":"images/G.jpg","H":"images/H.jpg","I":"images/I.jpg","J":"images/J.jpg","K":"images/K.jpg","L":"images/L.jpg","M":"images/M.jpg","N":"images/N.jpg","O":"images/O.jpg","P":"images/P.jpg","Q":"images/Q.jpg","R":"images/R.jpg","S":"images/S.jpg","T":"images/T.jpg","U":"images/U.jpg","V":"images/V.jpg","W":"images/W.jpg","X":"images/X.jpg","Y":"images/Y.jpg","Z":"images/Z.jpg"};
const SPECIAL=new Set(['I','U','X','Y']);
let index=0,marks=Array(26).fill(''),duration=180,left=180,timer=null,running=false,revealed=false;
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
 $('photo').src=PHOTOS[letter];$('photo').alt='Foto: '+word;
 $('answer').textContent=revealed?word:'';
 $('position').textContent=(index+1)+' / 26';
 $('message').textContent=revealed?'Das Wort ist: '+word:'Sieh dir das Bild an und sage das Wort laut.';
 $('ok').textContent=marks.filter(x=>x==='correct').length;
 $('no').textContent=marks.filter(x=>x==='wrong').length;
 $('skip').textContent=marks.filter(x=>x==='skipped').length;
 $('right').disabled=!!marks[index];$('wrong').disabled=!!marks[index];$('next').disabled=!!marks[index];
 drawRing();
}
function updateClock(){$('clock').textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0')}
function stopTimer(){if(timer)clearInterval(timer);timer=null;running=false}
function finish(){
 stopTimer();$('finish').style.display='block';
 $('result').textContent=`Richtig: ${marks.filter(x=>x==='correct').length} · Falsch: ${marks.filter(x=>x==='wrong').length} · Übersprungen: ${marks.filter(x=>x==='skipped').length}`;
 $('start').disabled=true;$('start').textContent='Beendet';
}
function advance(){if(index<25){index++;revealed=false;render()}else finish()}
function mark(kind){
 if(marks[index])return;
 marks[index]=kind;revealed=true;render();
 $('message').textContent=kind==='correct'?'Sehr gut!':kind==='wrong'?'Weiter üben!':'Übersprungen!';
 setTimeout(()=>{if(index<25)advance();else finish()},650);
}
function reset(){
 stopTimer();index=0;marks=Array(26).fill('');left=duration;revealed=false;
 $('finish').style.display='none';$('start').disabled=false;$('start').textContent='Start';updateClock();render();
}
function start(){
 if(running)return;if(marks.every(Boolean))reset();
 running=true;$('start').textContent='Läuft…';
 timer=setInterval(()=>{left--;updateClock();if(left<=0){finish();$('message').textContent='Die Zeit ist um!'}},1000);
}
$('right').addEventListener('click',()=>mark('correct'));
$('wrong').addEventListener('click',()=>mark('wrong'));
$('next').addEventListener('click',()=>mark('skipped'));
$('start').addEventListener('click',start);$('reset').addEventListener('click',reset);$('again').addEventListener('click',reset);
$('settingsBtn').addEventListener('click',()=>{$('settings').style.display=$('settings').style.display==='flex'?'none':'flex'});
$('apply').addEventListener('click',()=>{duration=Number($('limit').value);reset();$('settings').style.display='none'});
updateClock();render();
