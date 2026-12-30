(() => {
  const $ = (s) => document.querySelector(s);
  const canvas = $('#stadium');
  const ctx = canvas.getContext('2d');
  const state = {
    mode: 'batting', shot: 'helicopter', intent: 'stroke', bowling: 'pace', line: 'yorker', speed: 145,
    runs: 0, wickets: 0, balls: 0, busy: false, finished: false, animation: null, sound: false, toastTimer: 0,
    message: 'The crowd holds its breath.', lastOutcome: null, lastRun: null,
  };
  const totalBalls = 6;
  const rand = (n) => Math.floor(Math.random() * n);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function sizeCanvas() {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(box.width * dpr));
    canvas.height = Math.max(1, Math.round(box.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawScene(performance.now());
  }
  function roundedRect(c, x, y, w, h, r) {
    c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
  }
  function drawPlayer(x, y, scale, isBatter, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    const shirt = isBatter ? '#1d4bba' : '#214fa7';
    const glow = ctx.createRadialGradient(0, -38, 3, 0, -30, 66);
    glow.addColorStop(0, isBatter ? '#efa9572b' : '#8fb9ff20'); glow.addColorStop(1, '#17283200');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.ellipse(0, -30, 60, 76, 0, 0, Math.PI*2); ctx.fill();
    // legs, pads and shoes
    ctx.fillStyle = '#101c26'; ctx.beginPath(); ctx.moveTo(-12,-14); ctx.lineTo(-11,13); ctx.lineTo(-16,31); ctx.lineTo(-6,32); ctx.lineTo(0,8); ctx.lineTo(5,31); ctx.lineTo(16,31); ctx.lineTo(11,7); ctx.lineTo(13,-14); ctx.closePath(); ctx.fill();
    if (isBatter) { ctx.fillStyle='#e6e8df'; roundedRect(ctx,-17,-10,12,26,4); roundedRect(ctx,5,-10,12,26,4); ctx.strokeStyle='#c8d0ca'; ctx.lineWidth=1; for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-16,-4+i*8);ctx.lineTo(-6,-4+i*8);ctx.stroke();ctx.beginPath();ctx.moveTo(6,-4+i*8);ctx.lineTo(16,-4+i*8);ctx.stroke();}}
    ctx.fillStyle='#e7e9dc'; roundedRect(ctx,-19,29,16,7,3); roundedRect(ctx,4,29,16,7,3);
    // body and shirt
    ctx.fillStyle=shirt; ctx.beginPath(); ctx.moveTo(-16,-53); ctx.quadraticCurveTo(-25,-49,-24,-29); ctx.lineTo(-17,-8); ctx.lineTo(17,-8); ctx.lineTo(24,-29); ctx.quadraticCurveTo(25,-49,16,-53); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#f2f0dd'; ctx.beginPath();ctx.moveTo(-10,-50);ctx.lineTo(0,-39);ctx.lineTo(10,-50);ctx.lineTo(7,-45);ctx.lineTo(0,-35);ctx.lineTo(-7,-45);ctx.closePath();ctx.fill();
    ctx.fillStyle='#efad56'; ctx.fillRect(-4,-45,2,6); ctx.fillStyle='#f2f2df';ctx.fillRect(0,-45,2,6);ctx.fillStyle='#75c58a';ctx.fillRect(4,-45,2,6);
    // arms
    ctx.strokeStyle='#bf8059'; ctx.lineCap='round'; ctx.lineWidth=8;
    ctx.beginPath();ctx.moveTo(-17,-46);ctx.lineTo(-28,-31);ctx.lineTo(isBatter?-22:-34,-19);ctx.stroke();
    const rightArmY = state.animation && !state.animation.done ? -30 + Math.sin(t*.02)*5 : -28;
    ctx.beginPath();ctx.moveTo(17,-46);ctx.lineTo(27,-31);ctx.lineTo(isBatter?18:34,rightArmY);ctx.stroke();
    // neck, face and recognizable hair silhouettes
    ctx.fillStyle='#bc7955';ctx.fillRect(-5,-60,10,10);
    ctx.fillStyle='#bd7954';ctx.beginPath();ctx.ellipse(0,-70,12,15,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#161b1b';
    if (isBatter) { ctx.beginPath();ctx.moveTo(-12,-72);ctx.quadraticCurveTo(-15,-87,-1,-87);ctx.quadraticCurveTo(13,-88,13,-76);ctx.lineTo(9,-74);ctx.lineTo(4,-80);ctx.lineTo(-3,-77);ctx.lineTo(-9,-72);ctx.closePath();ctx.fill(); }
    else { ctx.beginPath();ctx.moveTo(-12,-74);ctx.quadraticCurveTo(-17,-88,-5,-88);ctx.quadraticCurveTo(4,-94,11,-84);ctx.quadraticCurveTo(17,-80,12,-71);ctx.lineTo(9,-73);ctx.quadraticCurveTo(6,-83,0,-81);ctx.quadraticCurveTo(-4,-74,-10,-72);ctx.closePath();ctx.fill(); }
    // face details
    ctx.strokeStyle='#613c30';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-6,-70);ctx.lineTo(-2,-70);ctx.moveTo(3,-70);ctx.lineTo(7,-70);ctx.stroke();
    ctx.fillStyle='#171d1c';ctx.beginPath();ctx.ellipse(-4,-69,1,1.4,0,0,Math.PI*2);ctx.ellipse(5,-69,1,1.4,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#794b3a';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-3,-62);ctx.quadraticCurveTo(1,-60,5,-63);ctx.stroke();
    // gloves
    ctx.fillStyle='#f2f1e6';ctx.beginPath();ctx.arc(isBatter?18:34,rightArmY,5,0,Math.PI*2);ctx.fill();
    // bat in batter's hands
    if (isBatter) {
      const swing = state.animation && state.animation.phase==='hit' ? Math.sin(clamp((t-state.animation.hitAt)/180,0,1)*Math.PI)*.75 : 0;
      ctx.save();ctx.translate(19,rightArmY);ctx.rotate(-.55+swing);
      ctx.strokeStyle='#d9c49c';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(4,-44);ctx.stroke();
      ctx.strokeStyle='#f0dfb7';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(4,-44);ctx.lineTo(9,-76);ctx.stroke();
      ctx.strokeStyle='#754d2e';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-13);ctx.stroke();ctx.restore();
    }
    ctx.restore();
  }
  function drawScene(t) {
    if (!ctx || !canvas.width) return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    ctx.clearRect(0,0,w,h);
    const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#172a37');sky.addColorStop(.47,'#344b4d');sky.addColorStop(1,'#193c32');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    // stadium roof and stands
    ctx.fillStyle='#101d27';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w,0);ctx.lineTo(w,35);ctx.quadraticCurveTo(w*.5,88,0,38);ctx.closePath();ctx.fill();
    for(let tier=0;tier<3;tier++){
      const y=35+tier*22, height=18;
      const grad=ctx.createLinearGradient(0,y,0,y+height);grad.addColorStop(0,['#29383e','#24363b','#20333a'][tier]);grad.addColorStop(1,'#172a30');ctx.fillStyle=grad;
      ctx.beginPath();ctx.moveTo(0,y+9);ctx.quadraticCurveTo(w*.48,y+48,w,y+5);ctx.lineTo(w,y+height+8);ctx.quadraticCurveTo(w*.5,y+height+50,0,y+height+10);ctx.closePath();ctx.fill();
      for(let i=0;i<Math.floor(w/8);i++){
        let x=i*8+((tier%2)*4), yy=y+9+Math.sin((x/w)*Math.PI)*15+Math.sin(x*.14+t*.0004)*2;
        ctx.fillStyle=['#f2b56b','#96c5aa','#dd7a69','#dee3bd','#8b9ed0'][i%5];ctx.globalAlpha=.35+(i%4)*.1;ctx.beginPath();ctx.arc(x,yy,1.1+(i%3)*.2,0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;
    }
    // floodlight bloom
    for(const x of [w*.09,w*.91]){let g=ctx.createRadialGradient(x,53,2,x,53,95);g.addColorStop(0,'#fff7d878');g.addColorStop(.22,'#fff0bd27');g.addColorStop(1,'#fff0bd00');ctx.fillStyle=g;ctx.fillRect(x-95,0,190,160);ctx.fillStyle='#f7f5d4';for(let j=0;j<4;j++)for(let i=0;i<5;i++){ctx.globalAlpha=.7;ctx.beginPath();ctx.arc(x+(i-2)*6,48+j*5,1.1,0,7);ctx.fill()}ctx.globalAlpha=1;}
    // field ellipse and boundary
    ctx.fillStyle='#315941';ctx.beginPath();ctx.ellipse(w*.5,h*.85,w*.62,h*.56,0,Math.PI,Math.PI*2);ctx.fill();
    const field=ctx.createRadialGradient(w*.5,h*.55,10,w*.5,h*.85,w*.65);field.addColorStop(0,'#477858');field.addColorStop(.7,'#2c6546');field.addColorStop(1,'#1f4938');ctx.fillStyle=field;ctx.beginPath();ctx.ellipse(w*.5,h*.84,w*.61,h*.57,0,Math.PI,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#d8dfba99';ctx.lineWidth=1.3;ctx.beginPath();ctx.ellipse(w*.5,h*.84,w*.57,h*.51,0,Math.PI,Math.PI*2);ctx.stroke();
    // cut grass stripes
    for(let i=0;i<7;i++){ctx.fillStyle=i%2?'#b6d89509':'#091e1b0c';ctx.beginPath();ctx.ellipse(w*.5,h*.88,w*(.12+i*.065),h*(.13+i*.053),0,Math.PI,Math.PI*2);ctx.fill();}
    // pitch with perspective
    ctx.fillStyle='#b09d74';ctx.beginPath();ctx.moveTo(w*.425,h*.47);ctx.lineTo(w*.575,h*.47);ctx.lineTo(w*.615,h*.98);ctx.lineTo(w*.385,h*.98);ctx.closePath();ctx.fill();
    ctx.fillStyle='#c2b18b';ctx.beginPath();ctx.moveTo(w*.425,h*.47);ctx.lineTo(w*.575,h*.47);ctx.lineTo(w*.603,h*.79);ctx.lineTo(w*.397,h*.79);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#e4d9b8';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(w*.409,h*.79);ctx.lineTo(w*.591,h*.79);ctx.stroke();ctx.beginPath();ctx.moveTo(w*.42,h*.5);ctx.lineTo(w*.58,h*.5);ctx.stroke();
    // distant boundary markers and crease
    ctx.fillStyle='#e2e4d6';for(let i=0;i<7;i++){const x=w*.4+i*w*.033;ctx.fillRect(x,h*.785,1.4,4);ctx.fillRect(x-1,h*.494,1.4,4);}
    // players in deep field perspective
    const scale=Math.max(.66,Math.min(1.05,w/650));
    drawPlayer(w*.68,h*.82,scale*.88,true,t);
    drawPlayer(w*.36,h*.60,scale*.58,false,t);
    // wickets
    function stumps(x,y,s){ctx.fillStyle='#e3ddc6';for(let i=0;i<3;i++)ctx.fillRect(x+i*s*3,y-s*15,s*1.3,s*15);ctx.fillRect(x-s,y-s*16,s*11,s*1.7);}
    stumps(w*.655,h*.793,1.25);stumps(w*.48,h*.51,.75);
    // ball animation
    if(state.animation&&!state.animation.done){
      const a=state.animation, progress=clamp((t-a.start)/a.duration,0,1), p=progress;
      const x=w*(.36+.29*p), y=h*(.57+.22*p-Math.sin(p*Math.PI)*.08);
      ctx.fillStyle='#ee734e';ctx.shadowColor='#ff9b5a';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(x,y,3.5+2*p,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
      ctx.strokeStyle='#ffe0b6';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.stroke();
      if(p>.75){ctx.globalAlpha=(p-.75)*3;ctx.fillStyle='#ee794a';ctx.font='800 15px Barlow Condensed';ctx.textAlign='center';ctx.fillText(a.outcome?.label||'PLAY',w*.67,h*.35);ctx.globalAlpha=1;}
    }
    // screen overlay result
    if(state.lastOutcome&&state.lastOutcome.until>t){ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='900 30px Barlow Condensed';ctx.shadowColor='#000';ctx.shadowBlur=9;ctx.fillText(state.lastOutcome.label,w*.5,h*.28);ctx.shadowBlur=0;}
    requestAnimationFrame(drawScene);
  }

  function showToast(text) {
    const toast=$('#toast');toast.textContent=text;toast.classList.add('visible');clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>toast.classList.remove('visible'),1700);
  }
  function updateUI() {
    $('#runs').textContent=state.runs;$('#wickets').textContent=state.wickets;
    $('#overs').textContent=`${Math.floor(state.balls/6)}.${state.balls%6}`;
    $('#ball-count').textContent=state.finished?'OVER COMPLETE':`BALL ${Math.min(state.balls+1,totalBalls)} OF ${totalBalls}`;
    $('#target-label').textContent=`TARGET 20`;
    $('#result-count').textContent=state.finished?(state.runs>=20?'TARGET REACHED':'OVER COMPLETE'):`${totalBalls-state.balls} BALL${totalBalls-state.balls===1?'':'S'} LEFT`;
    if(state.finished){
      $('#result-text').textContent=state.runs>=20?'You chased it down. What a finish!':'That is the over. Fancy another?';
      $('#play-shot .action-main').textContent='PLAY AGAIN';$('#deliver-ball .action-main').textContent='PLAY AGAIN';
      $('#phase-tag').textContent='INNINGS OVER';$('#scene-caption').textContent=state.runs>=20?'The legends rise to the moment.':'The crowd is ready for one more.';
    } else if(state.lastRun!==null){
      $('#result-text').textContent=state.lastOutcome?.message||'The ball is in play.';
    }
  }
  function switchMode(mode) {
    if(state.busy)return;
    state.mode=mode;
    $('#batting-tab').classList.toggle('active',mode==='batting');$('#bowling-tab').classList.toggle('active',mode==='bowling');
    $('#batting-tab').setAttribute('aria-selected',mode==='batting');$('#bowling-tab').setAttribute('aria-selected',mode==='bowling');
    $('#batting-controls').classList.toggle('hidden',mode!=='batting');$('#bowling-controls').classList.toggle('hidden',mode!=='bowling');
    $('#mode-description').textContent=mode==='batting'?'Read the line. Pick your shot. Make it count.':'Set your line. Change the pace. Find the edge.';
    $('#phase-tag').textContent=mode==='batting'?'THE CREASE':'THE RUN-UP';
    $('#scene-caption').textContent=mode==='batting'?'Dhoni waits. Bumrah charges in.':'Bumrah finds his mark. Dhoni takes guard.';
    if(state.mode==='bowling'&&state.bowling==='spin') $('#phase-tag').textContent='SPIN ATTACK';
  }
  function outcomesForBatting() {
    const lucky=Math.random();
    let quality=state.intent==='loft'?.58:.8;
    if(state.shot==='helicopter')quality+=state.intent==='loft'?.08:-.06;
    if(state.shot==='drive')quality+=.05;
    if(state.shot==='punch')quality+=.02;
    let runs;
    if(lucky<.07+(state.intent==='loft'?.07:0)) runs=-1;
    else if(lucky<quality*.24) runs=6;
    else if(lucky<quality*.44) runs=4;
    else if(lucky<quality*.61) runs=2;
    else if(lucky<quality*.82) runs=1;
    else if(lucky<.95) runs=0;
    else runs=-1;
    if(state.bowling==='pace'&&state.line==='yorker'&&state.speed>148&&runs!==-1&&Math.random()<.13) runs=-1;
    const timing = lucky<.15?'EARLY':lucky>.86?'LATE':'PERFECT';
    return makeOutcome(runs,timing);
  }
  function outcomesForBowling() {
    const luck=Math.random();
    const spinBoost=state.bowling==='spin'?.07:0;
    const speedBoost=state.speed>145?.07:state.speed<125?-.035:0;
    const lineBoost={yorker:.11,good:.04,bouncer:-.02}[state.line];
    const wicketChance=clamp(.12+spinBoost+speedBoost+lineBoost,.06,.34);
    const dotChance=clamp(.24+speedBoost+lineBoost,.14,.43);
    let runs;
    if(luck<wicketChance)runs=-1;
    else if(luck<wicketChance+dotChance)runs=0;
    else if(luck<.75)runs=1;
    else if(luck<.87)runs=2;
    else if(luck<.94)runs=4;
    else runs=6;
    return makeOutcome(runs,luck<wicketChance?'BEATEN':'');
  }
  function makeOutcome(runs,timing) {
    const labels={[-1]:'WICKET!',0:'DOT BALL',1:'1 RUN',2:'2 RUNS',3:'3 RUNS',4:'FOUR!',6:'SIX!'};
    const messages={[-1]:'Gone! The bowler wins this round.',0:'A dot ball. Build the pressure.',1:'Rotated the strike. Nice and easy.',2:'Good running between the wickets.',3:'Excellent running — three more.',4:'Timed beautifully. That races away!',6:'Out of the park! What a hit!'};
    return {runs,label:labels[runs],message:timing&&runs>=0?`${timing} TIMING · ${messages[runs]}`:messages[runs]};
  }
  function play() {
    if(state.busy)return;
    if(state.finished){resetMatch();return;}
    state.busy=true;
    const outcome=state.mode==='batting'?outcomesForBatting():outcomesForBowling();
    const now=performance.now();state.animation={start:now,duration:720,phase:'flight',hitAt:now+490,outcome,done:false};
    state.message=state.mode==='batting'?'Dhoni swings through the line.':'Bumrah lets it rip.';
    $('#scene-caption').textContent=state.message;$('#phase-tag').textContent=state.mode==='batting'?'SHOT IN MOTION':'DELIVERY IN FLIGHT';
    if(state.sound)playSound(outcome.runs);
    setTimeout(()=>{
      state.animation.phase='hit';
      state.runs+=Math.max(0,outcome.runs);if(outcome.runs===-1)state.wickets++;
      state.balls++;state.lastRun=outcome.runs;state.lastOutcome={...outcome,until:performance.now()+1600};
      $('#result-text').textContent=outcome.message;$('#scene-caption').textContent=outcome.message;
      $('#phase-tag').textContent=outcome.label;
      $('#delivery-flash').classList.remove('active');void $('#delivery-flash').offsetWidth;$('#delivery-flash').classList.add('active');
      state.animation.done=true;state.busy=false;
      if(state.balls>=totalBalls||state.runs>=20||state.wickets>=2)state.finished=true;
      updateUI();
      if(outcome.runs===6)showToast('SIX! That is out of the ground!');else if(outcome.runs===4)showToast('FOUR! Beautifully struck!');else if(outcome.runs===-1)showToast('WICKET! What a delivery!');
      if(!state.finished)setTimeout(()=>{if(!state.busy){$('#phase-tag').textContent=state.mode==='batting'?'THE CREASE':(state.bowling==='spin'?'SPIN ATTACK':'THE RUN-UP');$('#scene-caption').textContent=state.mode==='batting'?'Dhoni waits. Bumrah charges in.':'Bumrah finds his mark. Dhoni takes guard.';}},1800);
    },720);
  }
  function resetMatch() {
    state.runs=0;state.wickets=0;state.balls=0;state.finished=false;state.lastRun=null;state.lastOutcome=null;state.busy=false;state.animation=null;
    $('#result-text').textContent='Ready when you are, Captain.';$('#phase-tag').textContent=state.mode==='batting'?'THE CREASE':'THE RUN-UP';$('#scene-caption').textContent='The crowd holds its breath.';
    $('#play-shot .action-main').textContent='PLAY THE SHOT';$('#deliver-ball .action-main').textContent='BOWL THE BALL';updateUI();
  }
  function playSound(runs) {
    try{const AC=window.AudioContext||window.webkitAudioContext;const ac=new AC();const osc=ac.createOscillator(),gain=ac.createGain();osc.connect(gain);gain.connect(ac.destination);osc.type='sine';osc.frequency.value=runs===6?880:runs===4?680:runs===-1?180:440;gain.gain.setValueAtTime(.0001,ac.currentTime);gain.gain.exponentialRampToValueAtTime(.08,ac.currentTime+.02);gain.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.2);osc.start();osc.stop(ac.currentTime+.21);}catch(e){}
  }

  $('#batting-tab').addEventListener('click',()=>switchMode('batting'));
  $('#bowling-tab').addEventListener('click',()=>switchMode('bowling'));
  document.querySelectorAll('.shot-button').forEach(btn=>btn.addEventListener('click',()=>{if(state.busy)return;document.querySelectorAll('.shot-button').forEach(b=>b.classList.remove('selected'));btn.classList.add('selected');state.shot=btn.dataset.shot;}));
  document.querySelectorAll('.intent-button').forEach(btn=>btn.addEventListener('click',()=>{if(state.busy)return;document.querySelectorAll('.intent-button').forEach(b=>b.classList.remove('selected'));btn.classList.add('selected');state.intent=btn.dataset.intent;}));
  document.querySelectorAll('.bowl-type').forEach(btn=>btn.addEventListener('click',()=>{if(state.busy)return;document.querySelectorAll('.bowl-type').forEach(b=>b.classList.remove('selected'));btn.classList.add('selected');state.bowling=btn.dataset.bowl;const range=$('#speed-range');if(state.bowling==='spin'){range.min=75;range.max=120;state.speed=92;}else{range.min=115;range.max=155;state.speed=145;}range.value=state.speed;$('#speed-value').textContent=state.speed;$('#speed-value').parentElement.previousElementSibling?.replaceChildren(document.createTextNode('02 / DELIVERY SPEED'));$('#phase-tag').textContent=state.bowling==='spin'?'SPIN ATTACK':'THE RUN-UP';}));
  document.querySelectorAll('.line-pill').forEach(btn=>btn.addEventListener('click',()=>{if(state.busy)return;document.querySelectorAll('.line-pill').forEach(b=>b.classList.remove('active'));btn.classList.add('active');state.line=btn.dataset.line;}));
  $('#speed-range').addEventListener('input',e=>{state.speed=Number(e.target.value);$('#speed-value').textContent=state.speed;});
  $('#speed-down').addEventListener('click',()=>{const r=$('#speed-range');r.value=clamp(Number(r.value)-5,Number(r.min),Number(r.max));r.dispatchEvent(new Event('input'));});
  $('#speed-up').addEventListener('click',()=>{const r=$('#speed-range');r.value=clamp(Number(r.value)+5,Number(r.min),Number(r.max));r.dispatchEvent(new Event('input'));});
  $('#play-shot').addEventListener('click',play);$('#deliver-ball').addEventListener('click',play);
  $('#sound-toggle').addEventListener('click',e=>{state.sound=!state.sound;e.currentTarget.textContent=state.sound?'♫':'♪';e.currentTarget.style.color=state.sound?'#b2d1c3':'#758a88';showToast(state.sound?'Sound effects on':'Sound effects off');});
  window.addEventListener('keydown',e=>{
    if(e.code==='Space'){e.preventDefault();play();}
    if(e.key==='1'&&state.mode==='batting')document.querySelector('[data-shot="helicopter"]').click();
    if(e.key==='2'&&state.mode==='batting')document.querySelector('[data-shot="drive"]').click();
    if(e.key==='3'&&state.mode==='batting')document.querySelector('[data-shot="punch"]').click();
    if(e.key.toLowerCase()==='l'&&state.mode==='batting')document.querySelector('[data-intent="loft"]').click();
    if(e.key.toLowerCase()==='s'&&state.mode==='batting')document.querySelector('[data-intent="stroke"]').click();
  });
  window.addEventListener('resize',sizeCanvas);
  sizeCanvas();updateUI();
})();
