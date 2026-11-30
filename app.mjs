const $ = (s) => document.querySelector(s);
const app = $('#app');
const map = $('.map');
const drawer = $('#drawer');
const flood = { id:'flood', number:'42', road:'ช่วงชุมชนตัวอย่าง', area:'ต. ตัวอย่าง อ. พื้นที่สาธิต', km:'กม. 100+000 ถึง 101+600 · 1.60 กม.', status:'รถเล็กผ่านได้หนึ่งช่องจราจร', depth:'35 ซม.', roadImpact:'ทั้งสองฝั่ง · ทุกช่องจราจร', linked:true, hasIllustration:true, traffic:'partial' };
const other = { id:'other', number:'4355', road:'ทางเข้าชุมชนตัวอย่าง', area:'ต. สมมติ อ. พื้นที่สาธิต', km:'กม. 0+125 ถึง 0+251 · 126.00 ม.', status:'รถเล็กผ่านไม่ได้', depth:'25 ซม.', roadImpact:'ซ้ายทาง · ทุกช่องจราจร', linked:false, hasIllustration:false, traffic:'caution' };
const detour = {id:'route', number:'42', road:'ทางเบี่ยงขึ้นสะพานตัวอย่าง', area:'พื้นที่สาธิต · ใช้ได้ทั้งสองทิศทาง', km:'1.60 กม.', endpoint:{A:{name:'จุดกลับรถฝั่งชุมชน', reference:'พิกัดแผนผัง 55 / 81', shade:'#d9ebe4', line:'#387b68', sequence:['เข้าสู่ทางเบี่ยง 400.00 ม.','เลี้ยวขวาตามป้ายสาธิต 600.00 ม.','กลับเข้าทางหลัก 600.00 ม.']}, B:{name:'จุดกลับรถฝั่งสะพาน', reference:'พิกัดแผนผัง 77 / 58', shade:'#f2e3d3', line:'#985942', sequence:['เข้าสู่ทางเบี่ยงจากฝั่งสะพาน 600.00 ม.','เลี้ยวซ้ายตามป้ายสาธิต 600.00 ม.','กลับเข้าทางหลัก 400.00 ม.']}}};
const byId = { flood, other, route:detour };
const state = { popup:null, side:'A', focus:false, restore:null, list:'all', zoom:1, dialog:null };
let noticeTimer; let lastFocus;
const closeButton=(action, label)=>'<button class="icon" data-action="'+action+'" aria-label="'+label+'">×</button>';
const action=(id,text,primary=false)=>'<button data-action="'+id+'"'+(primary?' class="primary"':'')+'>'+text+'</button>';
const svg=(shade,line,side='')=>'<svg aria-hidden="true" viewBox="0 0 190 85" preserveAspectRatio="xMidYMid slice"><rect width="190" height="85" fill="'+shade+'"/><path d="M0 66 45 25 102 53 170 16 196 32V85H0" fill="#f4eee3"/><path d="M-8 80Q51 58 68 53T199 46M20 15L151 73" stroke="#c9c9bb" fill="none"/><path d="M32 64Q69 63 92 48T158 39" stroke="'+line+'" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="92" cy="48" r="9" fill="'+line+'"/>'+(side?'<text x="92" y="52" text-anchor="middle" font-size="10" fill="white">'+side+'</text>':'')+'</svg>';
const media=(r,wide=false)=>'<div class="media'+(wide?' detail-media':'')+'" role="img" aria-label="'+(r.hasIllustration?'ภาพประกอบจำลอง':'แผนที่ช่วงน้ำท่วมจำลองแทนรูป')+'">'+svg(r.hasIllustration?'#dbe8e6':'#dbecee',r.hasIllustration?'#26796f':'#bb4a52')+'</div>';
const endpoints=(side)=>{const item=detour.endpoint[side];return '<div class="media" role="img" aria-label="ภาพประกอบจำลองหมุด '+side+'">'+svg(item.shade,item.line,side)+'</div>'};
const routeLabel=()=>state.side==='A'?'A → B':'B → A';
const metrics=(r)=>'<div class="metrics"><div><small>ระดับน้ำ</small><b>'+r.depth+'</b></div><div><small>ถนนที่ได้รับผลกระทบ</small><b>'+r.roadImpact+'</b></div></div>';
function toast(text){const n=drawer.open?$('#dialog-notice'):$('#notice');n.textContent=text;n.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{n.hidden=true},3300)}
function resetScene(){
  state.popup=null;state.focus=false;state.restore=null;state.side='A';state.zoom=1;setZoom(0);drawPopup();drawMap();
}
function setZoom(delta){
  state.zoom=Math.min(1.35,Math.max(.85,state.zoom+delta));map.style.setProperty('--zoom',state.zoom);
  const pos={ 'flood-marker':[66,60],'other-marker':[80,47],'route-marker':[67,69],'pin-a':[54.8,80.92],'pin-b':[76.9,58.15] };
  for(const [id,[x,y]] of Object.entries(pos)){const marker=$('#'+id);marker.style.left=(64+(x-64)*state.zoom)+'%';marker.style.top=(62+(y-62)*state.zoom)+'%';}
}
function filtered(){
  const term=$('#search').value.trim().toLowerCase(), traffic=$('#traffic').value;
  return Object.values(byId).filter(r=>(!term||(r.number+' '+r.road).includes(term)) &&
   (state.list==='all'||(state.list==='detour' ? r===detour : r!==detour))
   && (traffic==='all'||r===detour||r.traffic===traffic));
}
function drawListing(){
  $('#filter-flood').setAttribute('aria-pressed',state.list==='flood');
  $('#filter-detour').setAttribute('aria-pressed',state.list==='detour');
  $('#filter-all').classList.toggle('active',state.list==='all');
  const rows=filtered();$('#count').textContent=rows.length+' รายการ';
  $('#cards').innerHTML=rows.map(r=>'<article class="card"><span class="badge">'+(r.status||'ทางเลี่ยงตัวอย่าง')+'</span><h3>ทล. '+r.number+' · '+r.road+'</h3><p>'+r.km+'</p><p>'+r.area+'</p><div class="row">'+action('detail-'+r.id,'ดูรายละเอียด',true)+action('map-'+r.id,'ดูบนแผนที่')+'</div></article>').join('') || '<p>ไม่พบรายการตัวอย่างที่ตรงกับการค้นหา</p>';
}
function drawMap(){
  const visible=filtered(), floods=$('#toggle-flood').checked, detours=$('#toggle-detour').checked;
  $('#flood-marker').hidden=!floods||!visible.includes(flood);$('#other-marker').hidden=!floods||!visible.includes(other);
  $('#route-marker').hidden=!detours||!visible.includes(detour);
  $('#flood-line').toggleAttribute('hidden',!floods||!visible.includes(flood));
  $('#detour-line').toggleAttribute('hidden',!state.focus&&(!detours||!visible.includes(detour)));
  $('.highway').toggleAttribute('hidden',!$('#toggle-highway').checked);
  $('#pin-a').hidden=!(state.focus||detours&&(state.popup?.kind==='route'||state.popup?.kind==='endpoint'||state.zoom>=1.18));
  $('#pin-b').hidden=$('#pin-a').hidden;
  $('#focus').hidden=!state.focus;map.dataset.focus=String(state.focus);
  $('#focus-state').textContent=state.side==='A'?'จาก A ไป B':'จาก B ไป A';
}
function drawPopup(){
  const node=$('#popup'), p=state.popup;node.hidden=!p;
  if(!p){node.replaceChildren();return}
  const r=byId[p.id];
  const put=(head,sub,body,footer)=>{node.innerHTML='<div class="popup-head"><div class="heading"><strong>'+head+'</strong><small>'+sub+'</small></div>'+closeButton('close-popup','ปิดป๊อปอัป')+'</div><div class="popup-body">'+body+'</div><footer>'+footer+'</footer>'};
  if(p.kind==='flood') {
    put('ทล. '+r.number,r.road,media(r)+'<span class="badge">'+r.status+'</span>'+metrics(r)+'<p>'+r.km+'</p><p>'+r.area+'</p><p>'+ (r.linked?'มีทางเลี่ยงตัวอย่าง 1 สาย':'ไม่มีทางเลี่ยง')+'</p>',action('detail-'+r.id,'ดูรายละเอียด',true)+'<div class="row">'+action(r.linked?'linked':'map-'+r.id,r.linked?'ดูเส้นทางเลี่ยง':'ดูบนแผนที่')+action('share','แชร์ (จำลอง)')+'</div>');
  }else if(p.kind==='route'){
    put('ทล. '+r.number,r.road,'<p>'+r.area+'</p><p><b>ระยะทางรวม '+r.km+'</b></p><p>A · '+r.endpoint.A.name+'<br>B · '+r.endpoint.B.name+'</p>',action('detail-route','ดูรายละเอียด',true)+action('focus','ดูตำแหน่งบนแผนที่'));
  }else{
    const s=state.side,item=r.endpoint[s];put('จุด '+s+' · ทล. '+r.number,item.name,endpoints(s)+'<p>จุดเริ่มต้นขา '+routeLabel()+'</p><p>'+item.reference+'</p>',action('navigate','เลือกนำทาง '+routeLabel(),true)+action('sample-location','ดูตำแหน่งตัวอย่าง'));
  }
}
function openReport(id){
  $('#sidebar').classList.remove('open');state.popup={kind:id==='route'?'route':'flood',id};if(!state.focus)state.side='A';
  drawPopup();drawMap();
}
function updateDialog(kind){
  const id=state.dialog.id,r=byId[id];
  const h=(t)=>'<div class="drawer-head"><h2>'+t+'</h2>'+closeButton('close-dialog','ปิดรายละเอียด')+'</div>';
  const body=(t)=>'<div class="drawer-body">'+t+'</div>';
  if(kind==='flood'||kind==='linked'){
    $('#detail').innerHTML=h('ทล. '+r.number+' · '+r.road)+body(media(r,true)+'<span class="badge">'+r.status+'</span>'+metrics(r)+'<p>'+r.km+'</p><p>'+r.area+'</p><h3>ทางเลี่ยงที่เชื่อมโยง</h3>'+(r.linked?'<article class="card"><b>ทล. 42 · ทางเบี่ยงขึ้นสะพานตัวอย่าง</b><p>A → B · '+detour.km+'</p><div class="detail-actions">'+action('focus','ดูตำแหน่งบนแผนที่',true)+'</div></article>':'<p>ยังไม่มีเส้นทางเลี่ยงที่เชื่อมกับเหตุการณ์นี้</p>')+'<p>เหตุการณ์จำลองสำหรับออกแบบ ไม่ใช่ข้อมูลล่าสุด</p>');
    if(kind==='linked')requestAnimationFrame(()=>$('#detail h3')?.scrollIntoView({block:'nearest'}));
  }else{
    const p=r.endpoint[state.side];
    $('#detail').innerHTML=h('ทล. '+r.number+' · '+r.road)+body('<div class="row direction">'+action('select-a','A → B',state.side==='A')+action('select-b','B → A',state.side==='B')+'</div>'+endpoints(state.side)+'<h3>จุดเริ่มต้นขา '+routeLabel()+' · '+p.name+'</h3><p>'+p.reference+'</p><p>ระยะทางรวม '+r.km+'</p><ol>'+p.sequence.map(t=>'<li>'+t+'</li>').join('')+'</ol><div class="detail-actions">'+action('mock-route','นำทางจากฝั่งนี้ '+routeLabel(),true)+action('focus','ดูตำแหน่งบนแผนที่')+'</div><p id="dialog-notice" class="dialog-notice" role="status" hidden></p>');
  }
}
function detail(id,mode){
  lastFocus=document.activeElement;state.dialog={id,kind:mode||(id==='route'?'route':'flood')};updateDialog(state.dialog.kind);
  if(!drawer.open)drawer.showModal();
}
function focus(){
  if(!state.focus)state.restore={popup:state.popup,dialog:state.dialog,zoom:state.zoom,side:state.side};
  state.focus=true;state.popup=null;if(drawer.open)drawer.close();state.dialog=null;
  drawMap();drawPopup();
}
function leaveFocus(){
  const old=state.restore;
  state.focus=false;state.restore=null;
  state.popup=old?.popup||null;state.side=old?.side||'A';state.zoom=old?.zoom||1;setZoom(0);
  drawMap();drawPopup();if(old?.dialog)detail(old.dialog.id,old.dialog.kind);
}
function layers(){
  const panel=$('#layer-panel'); panel.hidden=!panel.hidden;$('#layers').setAttribute('aria-expanded',String(!panel.hidden));
}
function routeClick(event){
  const button=event.target.closest('[data-action]');if(!button)return;
  const id=button.dataset.action;
  if(id==='close-popup'){state.popup=null;drawPopup();drawMap()}
  else if(id==='close-dialog')drawer.close();
  else if(id.startsWith('detail-'))detail(id.slice(7));
  else if(id.startsWith('map-')){if(id==='map-route')openReport('route');else{openReport(id.slice(4));setZoom(.1)}}
  else if(id==='linked')detail(state.popup.id,'linked');
  else if(id==='focus')focus();
  else if(id==='navigate')detail('route');
  else if(id==='select-a'||id==='select-b'){state.side=id.endsWith('a')?'A':'B';updateDialog('route');drawMap()}
  else if(id==='mock-route')toast('จำลองการนำทาง '+routeLabel()+' · ไม่เปิดแอปแผนที่');
  else if(id==='sample-location')toast('ตำแหน่งตัวอย่าง '+detour.endpoint[state.side].reference+' · ไม่ใช่พิกัดจริง');
  else if(id==='share')toast('จำลองการแชร์ · ไม่มีการส่งข้อมูล');
}
document.addEventListener('click',routeClick);
drawer.addEventListener('close',()=>{state.dialog=null;if(lastFocus?.isConnected)lastFocus.focus()});
$('#search').addEventListener('input',()=>{drawListing();drawMap()});
$('#traffic').addEventListener('change',()=>{drawListing();drawMap()});
for (const k of ['all','flood','detour'])$('#filter-'+k).onclick=()=>{state.list=k;drawListing();drawMap()};
$('#flood-marker').onclick=()=>openReport('flood');$('#other-marker').onclick=()=>openReport('other');
$('#route-marker').onclick=()=>openReport('route');$('#detour-line').addEventListener('click',()=>openReport('route'));
for(const letter of ['a','b'])$('#pin-'+letter).onclick=()=>{state.side=letter.toUpperCase();state.popup={kind:'endpoint',id:'route'};drawPopup();drawMap()};
$('#zoom-in').onclick=()=>{setZoom(.1);drawMap()};$('#zoom-out').onclick=()=>{setZoom(-.1);drawMap()};$('#reset').onclick=resetScene;
$('#layers').onclick=layers;$('#bottom-layers').onclick=layers;
for(const k of ['flood','detour','highway'])$('#toggle-'+k).onchange=drawMap;
$('#exit-focus').onclick=leaveFocus;
$('#theme').onclick=(event)=>{const next=app.dataset.theme!=='dark';app.dataset.theme=next?'dark':'light';event.target.setAttribute('aria-pressed',String(next))};
$('#open-list').onclick=()=>{$('#sidebar').hidden=false;$('#sidebar').classList.toggle('open')};
$('#close-list').onclick=()=>{if(window.matchMedia('(max-width:700px)').matches)$('#sidebar').classList.remove('open');else $('#sidebar').hidden=true};
$('#map-tab').onclick=()=>{$('#sidebar').classList.remove('open')};
$('.brand').onclick=()=>{$('#sidebar').hidden=false;$('#sidebar').classList.add('open')};
drawListing();drawMap();setZoom(0);
