'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],current=document.body.dataset.id,params=new URLSearchParams(location.search),version=document.body.dataset.version||'1.0.0',base='https://dr1abooda-svg.github.io/hama-history/',key='hama.reading.v1';
function node(tag,text){const e=document.createElement(tag);e.textContent=text;return e}
function notice(msg){$('#notice').textContent=msg;clearTimeout(notice.timer);notice.timer=setTimeout(()=>$('#notice').textContent='',4500)}
async function copy(value){try{await navigator.clipboard.writeText(value);notice('نُسخ النصّ')}catch{prompt('حدّد النصّ وانسخه يدويًّا',value)}}
function identify(dest){
const re=/^([a-z]+)\.html#p([1-9]\d*)$/.exec(dest);
if(!re||!Object.hasOwn(catalog,re[1]))return '';
const [title,pars]=catalog[re[1]],label=pars[Number(re[2])-1];return label?title+' — '+label:''}
function saved(){try{const item=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(item)?item.filter(i=>typeof i==='string'&&identify(i)):[]}catch{return []}}
function toggle(url){const set=new Set(saved());set.has(url)?set.delete(url):set.add(url);
try{localStorage.setItem(key,JSON.stringify([...set]));refresh()}catch{notice('تعذّر الحفظ في هذا المتصفّح. انسخ الاستشهاد للاحتفاظ بالموضع.')}}
function refresh(){
const items=saved();
all('[data-save]').forEach(btn=>{const on=items.includes(btn.dataset.save);btn.textContent=on?'أزل من المحفوظات':'احفظ الموضع';btn.setAttribute('aria-pressed',on)});
if($('#bookmarks')){const b=$('#bookmarks');b.replaceChildren();if(!items.length)b.textContent='لم تحفظ موضعًا بعد. اختر «احفظ الموضع» بعد أيّ فقرة من دراسة.';
items.forEach(url=>{const row=node('p',''),link=node('a',identify(url)),btn=node('button','إزالة');link.href=url;btn.onclick=()=>toggle(url);row.append(link,' ',btn);b.append(row)})}}
all('[data-save]').forEach(b=>b.onclick=()=>toggle(b.dataset.save));
all('[data-cite]').forEach(b=>b.onclick=()=>{const url=current+'.html'+b.dataset.cite;copy('أرشيف حماة، '+identify(url)+'، الإصدار '+version+'\n'+base+url)});
refresh();window.addEventListener('storage',refresh);
if($('#find')){
const form=$('#find'),fields=all('#find select'),norm=x=>x.normalize('NFKD').toLowerCase().replace(/[\u064b-\u065f\u0670ـ]/g,'').replace(/[ة]/g,'ه').replace(/ى/g,'ي').replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/[-،.,]/g,' ');
for(const el of [form.elements.q,...fields]){const q=params.get(el.name);if(q)el.value=q.slice(0,140)}
function render(){
const words=norm(form.elements.q.value.trim()).split(/\s+/),matches=records.filter(r=>fields.every(f=>!f.value||r[f.name].split('، ').includes(f.value))&&words.every(w=>norm([r.t,r.desc,r.scope,r.topic,r.terms].join(' ')).includes(w)));
$('#count').textContent=matches.length?'عدد النتائج '+matches.length.toLocaleString('ar-EG'):'لم نجد ما يطابق بحثك. اختصر الاسم أو ألغِ التصفية.';
const out=$('#results');out.replaceChildren();
for(const r of matches){const c=node('section',''),l=node('a',r.t),h=node('h3','');c.className='card';l.href=r.url;h.append(l);c.append(node('small',r.kind),h,node('p',r.desc));out.append(c)}}
form.oninput=render;form.onchange=render;form.onsubmit=e=>{e.preventDefault();render()};form.onreset=()=>{setTimeout(render);history.replaceState(null,'',location.pathname)};render()}
if($('#draft')){
const form=$('#draft'), f=form.elements, view=$('#preview');
const studyId=params.get('from');
const path=studyId+'.html#'+params.get('p');
const requestedVersion=params.get('v');
const legacyStudyLimits={'1.0.0':12,'1.1.0':14,'1.1.1':14,'1.2.0':16,'1.3.0':30,'1.4.0':48,'1.4.1':48,'1.5.0':58,'1.6.0':80,'1.7.0':109,'1.8.0':143,'1.9.0':169,'1.10.0':209};
const label=identify(path);
const extendedFamilyLimits={'1.5.0':16,'1.6.0':17,'1.7.0':18,'1.8.0':19,'1.9.0':21,'1.10.0':22};
const familyParagraphLimit=extendedFamilyLimits[requestedVersion]??(legacyStudyLimits[requestedVersion]>=16?12:8);
const paragraphNumber=Number(params.get('p')?.slice(1));
const existedInPreviousVersion=label && catalog[studyId][2]<=legacyStudyLimits[requestedVersion]
 && (studyId!=='mukhallalati' || paragraphNumber<=familyParagraphLimit)
 && (studyId!=='fouad' || paragraphNumber<=(legacyStudyLimits[requestedVersion]>=58?7:4))
 && (studyId!=='mukhallalatitrade' || paragraphNumber<=(legacyStudyLimits[requestedVersion]>=143?5:4));
const hasVersion=requestedVersion===version || existedInPreviousVersion;
const ref=label&&hasVersion?label+'\n'+base+path+'\nالإصدار '+requestedVersion:'';
$('#context').textContent=ref|| (location.search?'تعذّر التحقّق من مرجع الفقرة أو إصدارها. المسوّدة عامّة.':'مسوّدة عامّة. للربط بفقرة اختر «استدرك» من دراستها.');
function getText(){
for(const n of ['title','body'])f[n].setCustomValidity(!f[n].value.trim()?'اكتب نصًّا لهذا الحقل.':f[n].value.length>f[n].maxLength?'تجاوز النصّ الحدّ المسموح.':'');
f.f4.setCustomValidity(f.f4.value&&!/^https?:\/\/\S+$/i.test(f.f4.value)?'أدخل رابطًا يبدأ بـ https أو http.':'');
if(!form.reportValidity())return '';
const parts=['مسوّدة محليّة • أرشيف حماة',ref||'مساهمة عامّة',f.type.value,f.title.value.trim(),f.body.value.trim()];
for(let i=0;i<10;i++){const el=f['f'+i];if(el.value.trim())parts.push(el.parentNode.textContent+' — '+el.value.trim())}
for(const el of all('[type=checkbox]'))parts.push(el.parentNode.textContent+' — '+(f.type.value==='طلب سحب'?'مطلوب سحب الإذن':el.checked?'مأذون':'غير مأذون'));
view.textContent=parts.join('\n\n');return view.textContent}
form.oninput=()=>{view.textContent='';for(const n of ['title','body','f4'])f[n].setCustomValidity('');for(const el of all('[type=checkbox]')){el.disabled=f.type.value==='طلب سحب';if(el.disabled)el.checked=false}};
form.onsubmit=e=>{e.preventDefault();getText()};
form.onreset=()=>{view.textContent='';setTimeout(form.oninput)};
$('#copy').onclick=()=>{const t=getText();if(t)copy(t)};
$('#download').onclick=()=>{const t=getText();if(!t)return;const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff',t],{type:'text/plain;charset=utf-8'}));link.download='hama-draft.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)};
$('#print').onclick=()=>{if(getText())window.print()};form.querySelector('fieldset').disabled=false}
if($('#map')){
const map=L.map('map',{scrollWheelZoom:false,minZoom:13,maxZoom:18,attributionControl:false}).setView([35.134,36.751],14);
L.control.attribution({prefix:'Leaflet'}).addTo(map).addAttribution('© OpenStreetMap • iDAI.gazetteer');
L.polyline(geo.roads,{weight:2,color:'#d4c4a4',interactive:false}).addTo(map);
L.polyline(geo.rivers,{weight:6,color:'#4b96aa',interactive:false}).addTo(map);
const markers={};
for(const p of geo.places){const link=node('a',p.name+' ←');link.href='#m'+p.id;markers[p.id]=L.circleMarker(p.pos,{radius:7,color:'#fff',weight:2,fillColor:'#963e20',fillOpacity:1}).addTo(map).bindTooltip(p.name).bindPopup(link)}
function focusMap(id){const p=geo.places.find(p=>p.id===id);if(!p)return;map.setView(p.pos,16,{animate:false});markers[id].openPopup();$('#selection').textContent=p.name+' • '+p.pos.join(', ')}
all('[data-map]').forEach(b=>b.onclick=()=>{focusMap(b.dataset.map);$('#map').scrollIntoView({block:'center'})});focusMap(location.hash.slice(2))}
