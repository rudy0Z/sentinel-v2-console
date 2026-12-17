const $ = id => document.getElementById(id);
const icons = {
  Recon:'M2 6h13v11H2z M15 10l6-3v10l-6-3',
  Weather:'M2 9h13c4 0 4-6 0-6 M4 13h15c4 0 4 6 0 6 M2 17h8',
  Evacuation:'M4 19l5-6 4 2 7-10 M14 5h6v6 M3 6h6 M3 9h4',
  Resources:'M3 7l9-4 9 4-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5',
  Comms:'M8 8a6 6 0 0 0 0 8 M5 5a10 10 0 0 0 0 14 M16 8a6 6 0 0 1 0 8 M19 5a10 10 0 0 1 0 14 M12 10v9',
};
function icon(name){return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>'}
const names=Object.keys(icons), values=['2 aircraft airborne','ENE 22 mph','Plan P-1 pending','E-32 dispatched','Alert unsent'];
let mode='live', category='Evacuation', focus='hairpin', packet=false;
const moduleBox=(title,body)=>'<section class="module"><h3>'+title+'</h3>'+body+'</section>';
const caption=t=>'<p class="caption">'+t+'</p>';
const facts=rows=>'<div class="facts">'+rows.map(([a,b])=>'<div><span>'+a+'</span><b>'+b+'</b></div>').join('')+'</div>';
const metric=(value,note)=>'<strong class="readout">'+value+'</strong>'+caption(note);
const cards={
Evacuation:[
 ['Alert scope','<div class="scope"><div><strong>37</strong><small><i></i>Order</small></div><div><strong>345</strong><small><i></i>Warning</small></div><img class="scopeMap" src="zones.svg" alt="Scenario order and warning zone footprints"></div><div class="modulefoot">Households · proposed</div>'],
 ['Route comparison','<table><thead><tr><th>Zone 1</th><th>A · south</th><th>B · split</th></tr></thead><tbody><tr><td>Clearance</td><td>16 min</td><td>17 min</td></tr><tr><td>Via hairpin</td><td>37 homes</td><td>16 homes</td></tr></tbody></table><div class="modulefoot">TALON egress model</div>'],
 ['Field dependency','<div class="watchrow"><i></i><b>Encinal hairpin</b></div>'+caption('One outbound lane. Traffic control has yet to be confirmed.')]],
Weather:[['Wind',metric('22 mph','ENE · gusts to 38 mph')],['Station conditions',facts([['Relative humidity','8%'],['Temperature','66°F']])+caption('RAWS Malibu Hills · exercise feed')],['Spread estimate',metric('14 m/min','WSW · modeled spread, issued during sizing')]],
Recon:[['FT-01 · Kite',metric('Ridge watch','Monitoring Encinal Canyon Road for spot fires.')],['FT-02',metric('Airborne','Launched from Dock D-2 at T+04:00.')],['Fire confirmation',facts([['T+00:00','Heat reported'],['T+02:00','Active fire confirmed']])]],
Resources:[['Engine E-32',metric('Dispatched','Initial attack · dispatched at T+02:12.')],['Field coordination',facts([['FT-01','Road watch'],['SH-12','Traffic control proposed']])],['Intel package',metric('Sent to E-32','T+02:24 · dispatch log')]],
Comms:[['Public alert',metric('Unsent','Plan P-1 is awaiting operator authorization.')],['Proposed delivery',facts([['WEA','≈ 917 devices'],['Reverse 911','≈ 172 lines']])],['Receiving agency',metric('Sheriff / OES','County coordination · request follows authorization.')]]
};
const sectionNames={Evacuation:'Evacuation & routes',Weather:'Fire & weather',Recon:'Reconnaissance',Resources:'Field resources',Comms:'Communications'};
function showDeck(){
 $('deck').innerHTML=names.map((n,i)=>'<button data-category="'+n+'" aria-pressed="'+(n===category)+'" class="'+(n===category?'selected':'')+'"><span class="tabicon">'+icon(n)+'</span><b>'+n+'</b><small>'+values[i]+'</small></button>').join('');
 $('evidence').innerHTML='<div class="shelfhead"><span class="shelficon">'+icon(category)+'</span><h2>'+sectionNames[category]+'</h2><span class="sectiontag">T+06:30 <span class="slash">/</span> EXERCISE</span></div><div class="modules">'+cards[category].map(([a,b])=>moduleBox(a,b)).join('')+'</div>';
}
function source(id,title,sub){return '<button class="eRow" data-object="'+id+'">'+title+'<code>'+sub+'</code><span class="arrow">↗</span></button>'}
function block(title,body){return '<div class="block"><h3>'+title+'</h3>'+body+'</div>'}
function renderRail(){
 const reviewing=mode==='review';$('raillabel').textContent=reviewing?'Decision record':'Incident copilot';
 $('rail').innerHTML='<div class="status">'+(reviewing?'Recorded proposal':'Authorization required')+'<span>P-1</span></div><h2>Evacuate Zone 1.<br>Warn Zone 2.</h2><p class="lead">TALON proposes taking Zone 1 south to Pacific Coast Highway.</p>'+
 block('Basis for the recommendation','<p class="detailtxt">Route A keeps residents away from the fire head. Route B diverts the upper canyon along its flank.</p>')+
 block('Inspect the evidence',source('zones','Proposed alert zones','37 / 345')+source('hairpin','Encinal hairpin','1 lane')+source('routes','Alternate egress','Route B'))+
 block(reviewing?'Recorded constraint':'Condition to watch','<p class="detailtxt">Route A depends on Encinal Canyon Road staying clear of spot fires. FT-01 is watching the road.</p>')+
 (reviewing?block('State at the cursor',facts([['Plan','Proposed at 06:00'],['Authorization','Pending at 06:30'],['Public alert','Unsent']])):'<div class="actions"><button class="primary" id="packet">Review authorization <span>→</span></button></div>');
 if(packet&&!reviewing){$('rail').insertAdjacentHTML('beforeend','<div class="previewmsg"><b>Authorization preview</b><br>Request WEA and reverse-911 through the Sheriff and County OES. TALON would check the geofence and request SH-12 traffic control.</div>');}
 $('foot').innerHTML=reviewing?'<b>Read-only record</b><small>AS KNOWN THEN</small>':'<span class="voiceicon" aria-hidden="true">'+[4,9,15,10,6,12,5].map(h=>'<i style="height:'+h+'px"></i>').join('')+'</span><b>Talk to TALON</b><small>VOICE PREVIEW</small>';
}
function timeline(){
 const dot=(min,cls,title)=>'<span class="blip '+cls+'" style="left:'+min/8*100+'%" title="'+title+'" aria-label="'+title+'"></span>';
 const lane=(l,body)=>'<div>'+l+'</div><div class="track">'+body+'</div>';
 const ticks=[0,2,4,6,8].map(x=>'<span class="tick" style="left:'+x/8*100+'%">'+String(x).padStart(2,'0')+':00</span>').join('');
 $('evidence').innerHTML='<div class="shelfhead"><h2>Incident timeline</h2><span class="sectiontag">00:00 — 08:00 <span class="slash">/</span> ELAPSED TIME</span></div><div class="timeline">'+lane('Time',ticks)+lane('Observations',dot(0,'','Heat report')+dot(2,'','Active fire confirmed'))+lane('TALON',dot(1.3,'','Assessment proposed')+dot(4.2,'','Spread projection')+dot(6,'decision','Plan P-1 proposed'))+lane('Operator',dot(.6,'','Continue recon')+dot(5,'','Verify source')+dot(5.3,'','Escalate incident'))+lane('Dispatch',dot(2.2,'','E-32 dispatched')+dot(2.4,'','Intel sent to E-32'))+'</div>';
 $('deck').innerHTML='<div class="reviewstrip"><b>Plan P-1 proposed</b> · TALON egress <span>EVENT 06:00 &nbsp; / &nbsp; CURSOR 06:30</span></div>';$('deck').style.display='block';
}
const focusCategory={south:'Evacuation',aircraft:'Recon',zones:'Evacuation',routes:'Evacuation',hairpin:'Evacuation',fire:'Weather'};
function mark(){document.querySelectorAll('.eRow').forEach(el=>el.classList.toggle('current',el.dataset.object===focus));document.querySelectorAll('.pin').forEach(el=>el.classList.toggle('active',el.dataset.object===focus));}
function render(){const reviewing=mode==='review';$('live').classList.toggle('picked',!reviewing);$('review').classList.toggle('picked',reviewing);$('live').setAttribute('aria-pressed',!reviewing);$('review').setAttribute('aria-pressed',reviewing);$('mapstate').textContent=reviewing?'RECORDED OPERATIONS':'LIVE OPERATIONS';$('timekind').textContent=reviewing?'REPLAY PAUSED':'INCIDENT TIME';$('deck').style.display='';if(reviewing)timeline();else showDeck();renderRail();mark()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='live'||b.id==='review'){mode=b.id;packet=false;render();return}
 if(b.id==='packet'){packet=!packet;renderRail();if(packet)$('rail').lastElementChild.scrollIntoView({block:'nearest'});return}
 if(b.dataset.category){category=b.dataset.category;focus=category==='Evacuation'?'hairpin':category==='Weather'?'fire':'';showDeck();mark();return}
 if(b.dataset.object){focus=b.dataset.object;if(mode==='live'){category=focusCategory[focus];showDeck()}mark();document.querySelector('.pin.active')?.animate([{filter:'brightness(1.65)'},{filter:'brightness(1)'}],{duration:420})}
});
render();
