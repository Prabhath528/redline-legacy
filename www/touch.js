// on-screen controls send the same key codes the desktop game uses
const send=(type,code)=>dispatchEvent(new KeyboardEvent(type,{code})),pad=document.getElementById('touch');
const icon=d=>`<svg viewBox="0 0 24 24">${d}</svg>`;
const I={lights:'<path d="M14 5a7 7 0 010 14zM3 7h7M3 12h7M3 17h7"/>',left:'<path d="M15 5l-7 7 7 7"/>',right:'<path d="M9 5l7 7-7 7"/>',gas:'<path d="M6 13l6-6 6 6M6 19l6-6 6 6"/>',brake:'<circle cx="12" cy="12" r="6"/><path d="M4 5a10 10 0 000 14M20 5a10 10 0 010 14"/>',
 nitro:'<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',drift:'<path d="M5 20c8-2-2-9 5-16M13 21c8-2-2-9 5-16"/>',horn:'<path d="M3 10v4h4l7 5V5l-7 5zM17 9c2 2 2 4 0 6M19.5 6.5c4 3 4 8 0 11"/>',
 fuel:'<path d="M4 21V4h10v17M3 21h12M6 8h6M14 11h3v6a1.5 1.5 0 003 0V9l-3-3"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',cam:'<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>',
 reset:'<path d="M5 9a8 8 0 11-1 5M4 4v6h6"/>',up:'<path d="M12 20V5M6 11l6-6 6 6"/>',down:'<path d="M12 4v15M6 13l6 6 6-6"/>'};
for(const [name,code,css,cls] of [['left','KeyA','left:16px;bottom:18px','lr'],['right','KeyD','left:88px;bottom:18px','lr'],
 ['gas','KeyW','right:16px;bottom:18px'],['brake','KeyS','right:84px;bottom:18px'],['nitro','ShiftLeft','right:16px;bottom:86px'],['drift','Space','right:84px;bottom:86px'],
 ['horn','KeyH','right:152px;bottom:18px'],['fuel','KeyF','right:152px;bottom:86px'],['menu','Escape','right:136px;top:8px','s'],['cam','KeyC','right:188px;top:8px','s'],['reset','KeyR','right:240px;top:8px','s'],
 ['lights','KeyL','right:292px;top:8px','s'],
 ['up','KeyE','right:16px;bottom:154px','gear'],['down','KeyQ','right:84px;bottom:154px','gear']]){
 const b=document.createElement('b');b.innerHTML=icon(I[name]);b.ariaLabel=name;b.className=cls||'';b.style.cssText=css+(cls==='s'?';width:42px;height:42px':'');pad.append(b);
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);send('keydown',code);};
 b.onpointerup=b.onpointercancel=()=>send('keyup',code);}
{const b=document.createElement('b');b.textContent='START';b.ariaLabel='start';pad.append(b);b.onpointerdown=e=>{e.preventDefault();send('keydown','KeyI');send('keyup','KeyI');};}
// steering wheel: drag around the centre, springs back when released
const w=document.createElement('div');w.id='wheel';w.innerHTML=icon('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="2.5"/><path d="M2.5 11h7M14.5 11h7M12 14.5V22"/>');pad.append(w);
let id=null,from=0,turn=0;window.steer=0;
const angle=e=>{const r=w.parentNode.querySelector('#wheel').getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI;};
const set=a=>{turn=Math.max(-100,Math.min(100,a));w.firstChild.style.transform=`rotate(${turn}deg)`;window.steer=-turn/100;};
w.onpointerdown=e=>{e.preventDefault();id=e.pointerId;w.setPointerCapture(id);from=angle(e);};
w.onpointermove=e=>{if(e.pointerId!==id)return;const a=angle(e);set(turn+((a-from+540)%360)-180);from=a;};
w.onpointerup=w.onpointercancel=()=>{id=null;set(0);};
document.addEventListener('visibilitychange',()=>{if(document.hidden)send('keydown','Escape');});
