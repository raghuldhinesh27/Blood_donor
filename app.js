
(function(){
var KEY='lifelink-donors-v1',GROUPS=['A+','A-','B+','B-','AB+','AB-','O+','O-'],GAP=90;
var CAN={'O-':['O-'],'O+':['O+','O-'],'A-':['A-','O-'],'A+':['A+','A-','O+','O-'],'B-':['B-','O-'],'B+':['B+','B-','O+','O-'],'AB-':['AB-','A-','B-','O-'],'AB+':GROUPS};
var donors=[];
function today(){var t=new Date();t.setHours(0,0,0,0);return t}
function iso(d){var t=new Date(d.getTime()-d.getTimezoneOffset()*6e4);return t.toISOString().slice(0,10)}
function load(){
try{var s=localStorage.getItem(KEY);if(s){donors=JSON.parse(s);return}}catch(e){}
var t=today();function ago(n){return iso(new Date(t.getTime()-n*864e5))}
donors=[
{id:1,name:'Arun Kumar',age:29,group:'O+',phone:'9000000001',city:'Madurai',last:ago(120)},
{id:2,name:'Priya Selvam',age:34,group:'A+',phone:'9000000002',city:'Chennai',last:ago(30)},
{id:3,name:'Karthik Raj',age:41,group:'B+',phone:'9000000003',city:'Madurai',last:''},
{id:4,name:'Meena Devi',age:26,group:'O-',phone:'9000000004',city:'Coimbatore',last:ago(200)}];
save();
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(donors))}catch(e){}}
function elig(d){
if(d.age<18||d.age>65)return{ok:false,t:'Age outside 18 to 65'};
if(!d.last)return{ok:true,t:'Eligible now'};
var days=Math.floor((today()-new Date(d.last+'T00:00:00'))/864e5);
if(days>=GAP)return{ok:true,t:'Eligible now'};
return{ok:false,t:'Eligible in '+(GAP-days)+' days'};
}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function stats(){
var tiles=document.getElementById('tiles');tiles.textContent='';
GROUPS.forEach(function(g){
var n=donors.filter(function(d){return d.group===g}).length;
var li=el('li','tile'+(n<2?' low':''));li.appendChild(el('b','',String(n)));li.appendChild(el('span','',g+' donors'));if(n<2)li.appendChild(el('small','','Low, needs donors'));tiles.appendChild(li);
});
var ok=donors.filter(function(d){return elig(d).ok}).length;
var s=document.getElementById('stats');s.textContent='';
[[donors.length,'Total donors'],[ok,'Eligible to donate now'],[donors.length-ok,'Waiting period'],[reqs.filter(function(r){return !r.done}).length,'Open requests']].forEach(function(x){
var c=el('div','stat');c.appendChild(el('b','',String(x[0])));c.appendChild(el('span','',x[1]));s.appendChild(c);
});
}
function render(){
stats();
var fg=document.getElementById('fg').value,fc=document.getElementById('fc').value.trim().toLowerCase(),fe=document.getElementById('fe').value;
var allowed=fg?CAN[fg]:null;
document.getElementById('compat').textContent=fg?('Patient group '+fg+' can receive blood from: '+CAN[fg].join(', ')):'Pick a blood group to see compatible donors only.';
var rows=donors.filter(function(d){
return(!allowed||allowed.indexOf(d.group)>-1)&&(!fc||d.city.toLowerCase().indexOf(fc)>-1)&&(fe==='all'||elig(d).ok);
});
var ul=document.getElementById('list');ul.textContent='';
rows.sort(function(x,y){return (elig(y).ok?1:0)-(elig(x).ok?1:0)});
if(!rows.length){ul.appendChild(el('li','empty','No donors match. Change the filters or add a new donor.'));return}
rows.forEach(function(d){
var e=elig(d),li=el('li','donor');
li.appendChild(el('div','bg',d.group));
var mid=el('div');mid.appendChild(el('h3','',d.name));
mid.appendChild(el('div','meta',d.city+', age '+d.age+', '+d.phone));
mid.appendChild(el('div','meta',(d.last?'Last donated '+d.last:'Never donated')+(d.count?', '+d.count+' logged here':'')));
mid.appendChild(el('span','badge '+(e.ok?'ok':'wait'),e.t));li.appendChild(mid);
var a=el('div','acts');
var call=el('a','btn sm','Call');call.href='tel:'+d.phone.replace(/[^0-9+]/g,'');a.appendChild(call);
var dg=d.phone.replace(/[^0-9]/g,'');if(dg.length===10)dg='91'+dg;
var wa=el('a','btn ghost sm','WhatsApp');wa.href='https://wa.me/'+dg+'?text='+encodeURIComponent('Hello '+d.name+', a patient needs '+(fg||'your')+' blood. Can you donate? Please reply if you are available.');wa.target='_blank';wa.rel='noopener';a.appendChild(wa);
var lg=el('button','btn ghost sm','Log donation today');lg.type='button';lg.addEventListener('click',function(){d.last=iso(today());d.count=(d.count||0)+1;save();render()});a.appendChild(lg);
var rm=el('button','btn ghost sm','Remove');rm.type='button';rm.addEventListener('click',function(){if(rm.dataset.sure){donors=donors.filter(function(x){return x.id!==d.id});save();render()}else{rm.dataset.sure=1;rm.textContent='Tap again to confirm'}});a.appendChild(rm);
li.appendChild(a);ul.appendChild(li);
});
}
document.getElementById('f').addEventListener('submit',function(ev){
ev.preventDefault();
var d={id:Date.now(),name:n.value.trim(),age:+a.value,group:g.value,phone:p.value.trim(),city:c.value.trim(),last:document.getElementById('d').value};
if(d.last&&new Date(d.last)>today()){msg('Last donation date cannot be in the future.');return}
donors.unshift(d);save();this.reset();msg(d.name+' added as '+d.group+' donor.');render();
});
function msg(t){document.getElementById('msg').textContent=t}
['fg','fc','fe'].forEach(function(i){document.getElementById(i).addEventListener('input',render)});
var rs=document.getElementById('reset');
rs.addEventListener('click',function(){if(rs.dataset.sure){donors=[];save();render();rs.textContent='Clear all';delete rs.dataset.sure}else{rs.dataset.sure=1;rs.textContent='Tap again to clear'}});
var n=document.getElementById('n'),a=document.getElementById('a'),g=document.getElementById('g'),p=document.getElementById('p'),c=document.getElementById('c');
var RK='lifelink-requests-v1',reqs=[];
try{var r0=localStorage.getItem(RK);if(r0)reqs=JSON.parse(r0)}catch(e){}
function rsave(){try{localStorage.setItem(RK,JSON.stringify(reqs))}catch(e){}}
function rrender(){
var ul=document.getElementById('rlist');ul.textContent='';
if(!reqs.length){ul.appendChild(el('li','empty','No requests yet. Add one when a patient needs blood.'));return}
reqs.slice().sort(function(x,y){return (x.done?1:0)-(y.done?1:0)}).forEach(function(r){
var li=el('li','donor');li.appendChild(el('div','bg',r.group));
var mid=el('div');mid.appendChild(el('h3','',r.patient+' needs '+r.units+' unit'+(r.units>1?'s':'')));
mid.appendChild(el('div','meta',r.hospital+', '+r.city));
mid.appendChild(el('span','badge '+(r.done?'ok':(r.urgency==='Urgent'?'urgent':'wait')),r.done?'Fulfilled':r.urgency));li.appendChild(mid);
var ac=el('div','acts');
if(!r.done){
var fd=el('button','btn sm','Find donors');fd.type='button';fd.addEventListener('click',function(){document.getElementById('fg').value=r.group;document.getElementById('fc').value=r.city;document.getElementById('fe').value='ok';render();document.getElementById('listh').scrollIntoView({block:'start'})});ac.appendChild(fd);
var ok=el('button','btn ghost sm','Mark fulfilled');ok.type='button';ok.addEventListener('click',function(){r.done=true;rsave();rrender();render()});ac.appendChild(ok);
}
var rm=el('button','btn ghost sm','Remove');rm.type='button';rm.addEventListener('click',function(){if(rm.dataset.sure){reqs=reqs.filter(function(x){return x.id!==r.id});rsave();rrender();render()}else{rm.dataset.sure=1;rm.textContent='Tap again to confirm'}});ac.appendChild(rm);
li.appendChild(ac);ul.appendChild(li);
});
}
document.getElementById('rf').addEventListener('submit',function(ev){
ev.preventDefault();
reqs.unshift({id:Date.now(),patient:document.getElementById('rp').value.trim(),group:document.getElementById('rg').value,units:+document.getElementById('ru').value,hospital:document.getElementById('rh').value.trim(),city:document.getElementById('rc').value.trim(),urgency:document.getElementById('rt').value,done:false});
rsave();this.reset();document.getElementById('ru').value=1;rrender();render();
});
load();rrender();render();
})();
