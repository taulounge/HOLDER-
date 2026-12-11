const $=s=>document.querySelector(s),el=(t,c,h)=>{const e=document.createElement(t);e.className=c||'';e.innerHTML=h||'';return e};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// [название, цены, категория, описание]
const M=[['Эспрессо',[550],'Кофе','Короткий и насыщенный'],['Американо',[650,750],'Кофе','Эспрессо с водой'],['Капучино',[700,800],'Кофе','Эспрессо и молочная пена'],['Латте',[700,800],'Кофе','Мягкий кофе с молоком'],['Флэт уайт',[750],'Кофе','Эспрессо с тонким слоем молока'],['Раф',[1200],'Кофе','Эспрессо, взбитый со сливками'],['Фильтр',[850],'Кофе','Чистый вкус зерна'],['Айс латте',[900],'Холодные','Эспрессо, молоко и лёд'],['Айс американо',[850],'Холодные','Эспрессо, вода и лёд'],['Эспрессо тоник',[1100],'Холодные','Эспрессо с тоником'],['Чёрный / зелёный чай',[400,700],'Чай','Классический чай'],['Облепиха / имбирь',[750,1200],'Чай','Тёплый пряный чай'],['Апельсин / мята',[750,1200],'Чай','Цитрус и мята'],['Айс ти',[950],'Холодные','Холодный чай'],['Какао',[850],'Другое','Шоколадный и тёплый'],['Лондон фог',[850],'Другое','Чай эрл грей с молоком'],['Лимонад',[950],'Холодные','Освежающий'],['Мохито',[950],'Холодные','Лайм и мята'],['Смузи',[1200],'Холодные','Густой фруктовый напиток'],['Глинтвейн',[1500],'Другое','Горячий и пряный']];
const X=[['Сироп',100],['Молоко',100],['Лимон',100],['Мёд',100],['Растительное молоко',350]];
let sound=true,ac;
function beep(f=660){if(!sound)return;ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.06,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.15);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.16)}
$('#snd').onclick=e=>{sound=!sound;e.target.textContent=sound?'Звук вкл':'Звук выкл'};
// 3D: один WebGL-рендерер рисует все стаканы
let R,scene,cam,cup;
try{const T=THREE;R=new T.WebGLRenderer({antialias:true,alpha:true});R.setSize(600,600);scene=new T.Scene();cam=new T.PerspectiveCamera(30,1,.1,50);cam.position.set(0,1.1,9);cam.lookAt(0,0,0);cup=new T.Group();
const mat=(color,roughness)=>new T.MeshStandardMaterial({color,roughness,metalness:.05});
const add=(rt,rb,h,y,m,open)=>{const o=new T.Mesh(new T.CylinderGeometry(rt,rb,h,64,1,open),m);o.position.y=y;cup.add(o);return o};
const red=mat(0xb51f19,.55),green=mat(0x123f35,.35);
add(1.1,.8,2.9,-.25,red);add(1.2,1.2,.16,1.26,green);add(1.07,1.16,.3,1.48,green);add(.88,.98,.12,1.68,green);
const tab=new T.Mesh(new T.BoxGeometry(.4,.12,.26),green);tab.position.set(0,1.78,.6);cup.add(tab);
const img=new Image(),tex=new T.Texture(img);img.onload=()=>tex.needsUpdate=true;img.src=LOGO;
// изогнутая наклейка с оригинальным логотипом, спереди и сзади
for(const a of[0,Math.PI]){const g=new T.PlaneGeometry(1.45,1.45,32,32),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)-.2,r=.95+(y+.25)/2.9*.3+.012,t=p.getX(i)/r;p.setXYZ(i,r*Math.sin(t),y,r*Math.cos(t))}g.computeVertexNormals();const s=new T.Mesh(g,new T.MeshStandardMaterial({map:tex,alphaTest:.5,roughness:.6}));const uv=g.attributes.uv,al=document.createElement('canvas');al.width=al.height=256;const c=al.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,256,256);c.fillStyle='#fff';c.arc(128,128,126,0,7);c.fill();s.material.alphaMap=new T.CanvasTexture(al);s.rotation.y=a;cup.add(s)}
scene.add(cup,new T.HemisphereLight(0xfff2dd,0x2a1810,.85));for(const[c,x,z]of[[0xffffff,4,5],[0xffb36b,-5,-2]]){const l=new T.DirectionalLight(c,.7);l.position.set(x,3,z);scene.add(l)}
}catch(e){R=null}
const cups=[];let mx=0;addEventListener('pointermove',e=>mx=e.clientX/innerWidth-.5);
function mount(c){if(!R){c.classList.add('no');return}const s={c,x:c.getContext('2d'),a:0,v:0,vis:false};cups.push(s);let px=null;
c.onpointerdown=e=>{px=e.clientX;c.setPointerCapture(e.pointerId);e.stopPropagation()};c.onpointermove=e=>{if(px===null)return;s.v=(e.clientX-px)*.012;s.a+=s.v;px=e.clientX};c.onpointerup=c.onpointercancel=()=>px=null;
new IntersectionObserver(([e])=>s.vis=e.isIntersecting).observe(c)}
function loop(t){for(const s of cups)if(s.vis){s.a+=s.v+(calm?0:.006);s.v*=.94;const h=s.c.id==='hero';cup.rotation.set(0,s.a+(h?mx*.8+scrollY*.004:0),h?mx*.15:0);cup.position.y=calm?0:Math.sin(t/700)*.07;R.render(scene,cam);s.x.clearRect(0,0,s.c.width,s.c.height);s.x.drawImage(R.domElement,0,0,s.c.width,s.c.height)}requestAnimationFrame(loop)}
// корзина
let cart={};try{cart=JSON.parse(localStorage.holder||'{}')}catch(e){}
const sum=()=>Object.values(cart).reduce((a,i)=>a+i.p*i.q,0);
function draw(){const box=$('#items');box.innerHTML=Object.keys(cart).length?'':'<p>Корзина пуста. Выберите напиток в меню.</p>';
for(const[k,i]of Object.entries(cart)){const r=el('div','row',`<span>${k}<br><b>${i.p*i.q} ₸</b></span>`);for(const[l,d]of[['−',-1],[i.q,0],['+',1],['×',-99]]){const b=el(d?'button':'b',d?'btn':'',l);if(d)b.onclick=()=>{i.q+=d;if(i.q<1)delete cart[k];draw()};r.append(b)}box.append(r)}
$('#total').textContent='Итого: '+sum()+' ₸';$('#count').textContent=Object.values(cart).reduce((a,i)=>a+i.q,0);try{localStorage.holder=JSON.stringify(cart)}catch(e){}}
function add(name,p,from){(cart[name]=cart[name]||{p,q:0}).q++;beep();
const f=el(from?'img':'span','fly');if(from){f.src=from.classList.contains('no')?'img/cup.jpg':from.toDataURL();const a=from.getBoundingClientRect(),b=$('#cartBtn').getBoundingClientRect();f.style.left=a.left+a.width/2-75+'px';f.style.top=a.top+'px';document.body.append(f);f.offsetWidth;f.style.transform=`translate(${b.left-a.left-a.width/2+b.width/2}px,${b.top-a.top-50}px) scale(.12) rotate(25deg)`}
setTimeout(()=>{f.remove();draw();const b=$('#cartBtn');b.classList.remove('bump');b.offsetWidth;b.classList.add('bump');beep(990)},from?800:0)}
const open=v=>{$('#cart').classList.toggle('open',v);$('#cart').inert=!v;beep(440)};
$('#cartBtn').onclick=()=>open(true);$('#close').onclick=()=>open(false);addEventListener('keydown',e=>e.key==='Escape'&&open(false));
$('#copy').onclick=e=>{const s=Object.entries(cart).map(([k,i])=>`${k} × ${i.q}`).join('\n')+`\nИтого: ${sum()} ₸`;navigator.clipboard?.writeText(s).then(()=>e.target.textContent='Скопировано',()=>prompt('Ваш заказ',s))};
// меню
function render(cat){$('#rail').innerHTML='';cups.splice(1);for(const[n,ps,c,d]of M){if(cat!=='Все'&&c!==cat)continue;
const k=el('article','card',`<canvas class="cup" width="400" height="400"></canvas><h3>${n}</h3><p>${d}</p>${ps[1]?`<select aria-label="Объём">${ps.map((p,i)=>`<option value="${i}">${i?'Большой':'Малый'}, ${p} ₸</option>`).join('')}</select>`:''}<div class="row"><strong>${ps[0]} ₸</strong><button class="btn dark">В корзину</button></div>`),cv=k.querySelector('canvas'),sel=k.querySelector('select');
if(sel)sel.onchange=()=>k.querySelector('strong').textContent=ps[sel.value]+' ₸';
k.querySelector('button').onclick=()=>add(n+(sel?(+sel.value?' (большой)':' (малый)'):''),ps[sel?sel.value:0],cv);$('#rail').append(k);mount(cv)}$('#rail').scrollLeft=0}
mount($('#hero'));
for(const c of['Все','Кофе','Холодные','Чай','Другое']){const b=el('button','btn dark'+(c==='Все'?' on':''),c);b.onclick=()=>{document.querySelectorAll('#chips button').forEach(x=>x.classList.toggle('on',x===b));render(c)};$('#chips').append(b)}
render('Все');
for(const[n,p]of X){const k=el('article','card',`<h3>${n}</h3><div class="row"><strong>${p} ₸</strong><button class="btn dark" aria-label="Добавить: ${n}">+</button></div>`);k.querySelector('button').onclick=()=>add('Добавка: '+n,p);$('#extras').append(k)}
document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>$('#rail').scrollBy({left:b.dataset.d*320,behavior:'smooth'}));
// перетаскивание мышью с инерцией (на телефоне работает родной свайп)
document.querySelectorAll('.rail').forEach(r=>{let x=null,v=0;r.onpointerdown=e=>{if(e.pointerType==='mouse'&&!e.target.closest('button,select')){x=e.clientX;v=0;r.classList.add('drag')}};
addEventListener('pointermove',e=>{if(x!==null){v=x-e.clientX;r.scrollLeft+=v;x=e.clientX}});addEventListener('pointerup',()=>{if(x===null)return;x=null;const go=()=>{r.scrollLeft+=v;v*=.93;if(Math.abs(v)>1)requestAnimationFrame(go);else r.classList.remove('drag')};go()})});
// главный слайдер
let h=0,timer;function hero(i){h=i;const[n,p,,d]=M[[2,7,5,0][i]];$('#hName').textContent=n;$('#hDesc').textContent=d;$('#hPrice').textContent=p[0]+' ₸';$('#giant').textContent=Array(4).fill(n.split(' ').pop()).join('\n');$('#hAdd').onclick=()=>add(n+(p[1]?' (малый)':''),p[0],$('#hero'));[...$('#dots').children].forEach((x,j)=>x.className=j===i?'on':'')}
for(let i=0;i<4;i++){const b=el('button');b.ariaLabel='Напиток '+(i+1);b.onclick=()=>{clearInterval(timer);hero(i)};$('#dots').append(b)}
hero(0);if(!calm)timer=setInterval(()=>hero((h+1)%4),4000);
// галерея
const G=['facade','team','interior','cup','coffee','art'];let g=0;const show=i=>{g=(i+6)%6;$('#box img').src=`img/${G[g]}.jpg`};
G.forEach((n,i)=>{const b=el('button','',`<img loading="lazy" src="img/${n}.jpg" alt="HOLDER coffee, фото ${i+1}">`);b.onclick=()=>{show(i);$('#box').showModal()};$('#grid').append(b)});
$('#prev').onclick=()=>show(g-1);$('#next').onclick=()=>show(g+1);$('#shut').onclick=()=>$('#box').close();
draw();if(R)requestAnimationFrame(loop);
if(window.gsap&&!calm){gsap.registerPlugin(ScrollTrigger);gsap.from('h1,#home>p,#home>.btn,.stage',{y:60,opacity:0,stagger:.12,duration:1,ease:'power3.out'});
gsap.utils.toArray('h2,.big,.grid button,#rail').forEach(e=>gsap.from(e,{y:50,opacity:0,duration:.8,scrollTrigger:{trigger:e,start:'top 90%'}}));
gsap.utils.toArray('.par').forEach(e=>gsap.fromTo(e,{scale:.85},{scale:1,scrollTrigger:{trigger:e,start:'top bottom',end:'center center',scrub:true}}))}
