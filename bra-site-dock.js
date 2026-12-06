// All suggestions and section matching run in the current page; no requests or storage.
(() => {
  const sound=initSound();
  if (document.body.hasAttribute("data-bra-audio-home")) { window.braCommunityAudio=sound; return; }
  if (window.parent!==window && new URLSearchParams(location.search).has("from-orb")) {
    document.addEventListener("click",event=>{
      if (event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey) return;
      const a=event.target.closest?.("a[href]");if(!a||a.target||a.hasAttribute("download"))return;
      const href=new URL(a.href);
      if (href.origin!==location.origin) return;
      if (href.pathname===location.pathname) {
        const section=href.hash && document.getElementById(href.hash.slice(1));
        if (!section) return;
        // A step inside the embedded page must not add another Back step above Home.
        event.preventDefault();
        history.replaceState(history.state,'',location.pathname+location.search+href.hash);
        section.scrollIntoView();
        return;
      }
      event.preventDefault();
      if (href.pathname.endsWith("/BRA-Minimal.html")) window.parent.braBackFromCommunity?.();
      else window.top.location.href=href.href;
    });
  }

  function initSound() {
    const control=document.querySelector(".bra-sound-toggle");
    const AC=window.AudioContext||window.webkitAudioContext;
    if (!control||!AC) return null;
    let host=null;
    try {if(window.parent!==window && new URLSearchParams(location.search).has("from-orb"))host=window.parent.braCommunityAudio;} catch {}
    let enabled=true, ctx, master, noiseBuffer, lastTick=-Infinity;
    try { enabled=sessionStorage.getItem("bra-audio")!=="off"; } catch {}
    function updateControl() {
      const label=enabled?"Выключить звук":"Включить звук";
      control.setAttribute("aria-label",label);control.setAttribute("aria-pressed",String(enabled));control.title=label;
    }
    function wake() {
      try {
        if (!ctx) {
          ctx=new AC(); master=ctx.createGain(); master.gain.value=enabled ? .26 : 0;
          const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-17;limiter.ratio.value=5;
          master.connect(limiter);limiter.connect(ctx.destination);
          noiseBuffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*1.6),ctx.sampleRate);
          const n=noiseBuffer.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;
        }
        if (ctx.state!=="running") ctx.resume()?.catch(()=>{});
      } catch {}
    }
    function envelope(at,duration,level,attack) {
      const g=ctx.createGain();g.gain.setValueAtTime(.0001,at);
      g.gain.exponentialRampToValueAtTime(level,at+attack);
      g.gain.exponentialRampToValueAtTime(.0001,at+duration);g.connect(master);return g;
    }
    function tone(at,duration,f0,f1,level,attack) {
      const v=ctx.createOscillator();v.type="sine";v.frequency.setValueAtTime(f0,at);
      v.frequency.exponentialRampToValueAtTime(f1,at+duration);v.connect(envelope(at,duration,level,attack));
      v.start(at);v.stop(at+duration+.01);
    }
    function air(at,duration,f0,f1,level,attack) {
      const v=ctx.createBufferSource(),bp=ctx.createBiquadFilter();v.buffer=noiseBuffer;
      bp.type="bandpass";bp.Q.value=.85;bp.frequency.setValueAtTime(f0,at);
      bp.frequency.exponentialRampToValueAtTime(f1,at+duration);v.connect(bp);bp.connect(envelope(at,duration,level,attack));
      v.start(at,Math.random()*Math.max(0,noiseBuffer.duration-duration-.01),duration);
    }
    const orb=document.querySelector(".hero-orb");
    let drone=null, leaving=false, finger=null, energy=0, fingerPan=0, previousMove=0, x0=0, y0=0, pendingHit=0;
    const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
    const aim=(param,v,t,k=.12)=>param?.setTargetAtTime(v,t,k);
    function quiet(k=.09) { if(drone&&ctx)aim(drone.gain.gain,0,ctx.currentTime,k); }
    function makeDrone() {
      const gain=ctx.createGain(); gain.gain.value=0;gain.connect(master);
      const blend=ctx.createBiquadFilter();blend.type="lowpass";blend.Q.value=.85;blend.connect(gain);
      function route(source,amount,pan=0){
        const volume=ctx.createGain();volume.gain.value=amount;source.connect(volume);
        const stereo=ctx.createStereoPanner?.();
        if(stereo){stereo.pan.value=pan;volume.connect(stereo);stereo.connect(blend);}else volume.connect(blend);
        return {source,volume,stereo};
      }
      function voice(type,amount,pan=0){
        const v=ctx.createOscillator();v.type=type;const node=route(v,amount,pan);v.start();return node;
      }
      const sub=voice("sine",.36), body=voice("triangle",.1), edge=voice("sine",.04);
      const left=voice("triangle",.12,-.64),right=voice("triangle",.12,.64);
      const noise=ctx.createBufferSource(), halo=ctx.createBiquadFilter();
      halo.type="bandpass";halo.Q.value=.7;noise.buffer=noiseBuffer;noise.loop=true;noise.connect(halo);noise.start();
      const haze=route(halo,.1);
      const wobble=ctx.createOscillator(), warble=ctx.createGain();
      wobble.frequency.value=.48;warble.gain.value=1.6;wobble.connect(warble);
      warble.connect(left.source.frequency);warble.connect(right.source.frequency);wobble.start();
      return {gain,blend,sub,body,edge,left,right,haze,halo,warble};
    }
    function shape(override,release=false) {
      if(!orb||orb.hasAttribute("data-await-start")||!enabled||ctx?.state!=="running"||document.hidden||leaving&&!release)return;
      if(!drone)drone=makeDrone();
      const side=orb.orbSide||orb.startSide||1, large=orb.startSide||1, small=orb.endSide||large;
      const range=Math.log(large/small);
      const spread=override ?? clamp(range>.04 ? Math.log(side/small)/range : 1-(orb.dockProgress||0));
      const b=drone,t=ctx.currentTime, hit=release?0:energy;
      let hz=76-spread*31+hit*6;
      aim(b.sub.source.frequency,hz,t);aim(b.body.source.frequency,hz*2,t);aim(b.edge.source.frequency,hz*3,t);
      aim(b.left.source.frequency,hz*2-(.7+spread*4.2),t);
      aim(b.right.source.frequency,hz*2+(.7+spread*4.5),t);
      aim(b.sub.volume.gain,.19+spread*.32+hit*.045,t);
      aim(b.body.volume.gain,.19-spread*.065+hit*.1,t);
      aim(b.edge.volume.gain,.058+hit*.05,t);
      for(const [sign,v] of [[-1,b.left],[1,b.right]]){
        aim(v.stereo?.pan,clamp(sign*(.065+spread*.62)+fingerPan*hit*.18,-1,1),t);
        aim(v.volume.gain,.032+spread*.125+hit*.04,t);
      }
      aim(b.haze.volume.gain,.035+spread*.19+hit*.04,t);
      aim(b.halo.frequency,146+spread*40+hit*150,t);
      aim(b.warble.gain,.24+spread*2.7+hit*1.25,t);
      aim(b.blend.frequency,430+spread*170+hit*490,t);
      if(!release)aim(b.gain.gain,.38+spread*.15+hit*.10,t,.21);
    }
    function assemble() {
      shape();
      if(pendingHit && ctx?.state==="running") {
        const recent=performance.now()-pendingHit<500;pendingHit=0;
        if(recent)contact();
      }
    }
    function contact() {
      if(!enabled||leaving||!orb)return;
      const t=ctx?.currentTime;
      energy=.77;fingerPan=0;
      if(t!==undefined&&ctx.state==="running"){
        tone(t,.32,116,69,.15,.034);tone(t,.27,212,149,.06,.025);
        air(t,.30,480,210,.085,.043);
      } else pendingHit=performance.now();
      shape();
      setTimeout(()=>{if(finger===null){energy=0;fingerPan=0;shape();}},340);
    }
    function exitPulse() {
      if(!enabled)return;
      if(!ctx)wake();
      const requested=performance.now();
      const play=()=>{
        if(!enabled||leaving||ctx?.state!=="running"||performance.now()-requested>480)return;
        const t=ctx.currentTime;
        tone(t,.41,102,56,.19,.018);
        tone(t,.31,199,112,.073,.014);
        air(t,.30,510,245,.059,.022);
      };
      if(ctx?.state==="running")play();
      else ctx?.resume()?.then(play).catch(()=>{});
    }
    let flightPhase=-1;
    const soften=x=>{const t=clamp(x);return t*t*(3-2*t);};
    function flight() {
      leaving=true;energy=0;fingerPan=0;flightPhase=-1;
    }
    function disperse(progress) {
      if(!leaving||!drone||!enabled||ctx?.state!=="running"||document.hidden)return;
      if(progress!==1&&progress-flightPhase<.022)return;
      flightPhase=progress;
      // Widen and lower the existing hum as the particles spread, then let it dissolve.
      const spread=soften(progress/.68);
      shape(spread,true);
      const envelope=(.38+.10*spread)*(1-soften((progress-.11)/.86));
      aim(drone.gain.gain,envelope,ctx.currentTime,progress===1?.018:.05);
    }
    function type() {
      if(host){host.type();return;}
      if (!enabled||ctx?.state!=="running") return;
      const t=ctx.currentTime;if(t-lastTick<.053)return;lastTick=t;
      const variation=.87+Math.random()*.25;
      air(t,.047,1920*variation,790*variation,.2,.004);tone(t,.027,220*variation,130*variation,.035,.003);
    }
    control.hidden=false;updateControl();
    function setEnabled(state) {
      enabled=state;updateControl();
      try { sessionStorage.setItem("bra-audio",enabled?"on":"off"); } catch {}
      if(host){host.setEnabled(enabled);return;}
      if (enabled) wake();
      if (master) master.gain.setTargetAtTime(enabled?.26:0,ctx.currentTime,.018);
      if (enabled) { if (ctx?.state==="running") assemble(); else ctx?.resume()?.then(assemble).catch(()=>{}); }
      else quiet();
    }
    control.addEventListener("click",()=>setEnabled(!enabled));
    // Carry opt-in across the same-origin pages; retry when the browser next accepts a gesture.
    const gesture=()=>{
      if(!enabled||host)return;
      wake();
      if(ctx?.state==="running")assemble();else ctx?.resume()?.then(assemble).catch(()=>{});
    };
    for(const input of ["pointerup","touchend","click","keydown"])
      document.addEventListener(input,gesture,{passive:true,capture:true});
    orb?.addEventListener("orb-intro-start",assemble);
    orb?.addEventListener("orb-dock-progress",assemble);
    orb?.addEventListener("orb-ready",assemble);
    orb?.addEventListener("orb-engaged",contact);
    let lastMouseTime=0, mouseX=0, mouseY=0, mouseDecay;
    function restMouse() {
      clearTimeout(mouseDecay);
      lastMouseTime=0;
      if(finger===null){energy=0;fingerPan=0;shape();}
    }
    orb?.addEventListener("orb-mouse-motion",event=>{
      if(!enabled||leaving||finger!==null)return;
      const {x,y}=event.detail,now=performance.now(),dt=now-lastMouseTime;
      if(lastMouseTime && dt<32)return;
      if(!ctx)wake();
      energy=lastMouseTime ? clamp(.48+Math.hypot(x-mouseX,y-mouseY)*720/dt) : .59;
      fingerPan=clamp(x*2,-1,1);
      mouseX=x;mouseY=y;lastMouseTime=now;
      shape();
      clearTimeout(mouseDecay);mouseDecay=setTimeout(restMouse,220);
    });
    orb?.addEventListener("orb-mouse-leave",restMouse);
    orb?.addEventListener("pointerdown",event=>{
      const target=event.composedPath().some(node=>node.classList?.contains("scatter"));
      if(!target||!event.isPrimary)return;
      finger=event.pointerId; x0=event.clientX; y0=event.clientY;previousMove=performance.now();
    });
    orb?.addEventListener("pointermove",event=>{
      if(finger!==event.pointerId||leaving)return;
      const now=performance.now(),dt=now-previousMove;if(dt<42)return;
      const r=orb.getBoundingClientRect();
      fingerPan=clamp((event.clientX-(r.left+r.width/2))/Math.max(1,(orb.orbSide||r.width)/2),-1,1);
      energy=clamp(.24+Math.hypot(event.clientX-x0,event.clientY-y0)/dt*.78);
      x0=event.clientX;y0=event.clientY;previousMove=now;shape();
    },{passive:true});
    for(const ev of ["pointerup","pointercancel"])addEventListener(ev,event=>{
      if(event.pointerId!==finger)return;finger=null;
      setTimeout(()=>{if(finger===null){energy=0;fingerPan=0;shape();}},160);
    },{passive:true});
    orb?.addEventListener("orb-exit-start",exitPulse);
    orb?.addEventListener("orb-flight-start",flight);
    orb?.addEventListener("orb-flight-progress",event=>disperse(event.detail));
    orb?.addEventListener("orb-audio-return",()=>{leaving=false;shape();});
    document.addEventListener("visibilitychange",()=>{if(document.hidden)quiet();else shape();});
    addEventListener("pageshow",()=>{
      try {enabled=sessionStorage.getItem("bra-audio")!=="off";} catch {}
      updateControl();if (master) master.gain.value=enabled?.26:0;
    });
    return {type,setEnabled,running:()=>enabled&&ctx?.state==="running"};
  }

  const overview = 'BRA-Minimal.html';
  const integration = 'BRA-Integration.html#automation';
  const communityClose = 'BRA-Community.html#join-actions';
  const navMap = {
    'BRA-Community.html': [overview, 'На главную'],
    'BRA-Integration.html': [overview, 'На главную'],
    'BRA-News.html': [communityClose, 'В комьюнити'],
    'BRA-Conditions.html': [communityClose, 'В комьюнити'],
    'BRA-Integration-Examples.html': [integration, 'К направлениям'],
  };
  const current = location.pathname.split('/').pop();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');


  const root=document.documentElement;
  const intro=document.querySelector("#community-intro[data-bra-type]");
  const about=document.querySelector(".community-about[data-bra-type]");
  const sequence=root.hasAttribute("data-bra-sequence");
  const throughOrb=root.hasAttribute("data-bra-arrival");
  function completeIntro(reveal=false) {
    if (!root.hasAttribute("data-bra-sequence")) return;
    if (reveal && !reduced.matches && !document.hidden) root.setAttribute("data-bra-intro-reveal","");
    root.removeAttribute("data-bra-arrival");
    root.removeAttribute("data-bra-sequence");
    root.removeAttribute("data-bra-about");
    document.dispatchEvent(new Event("bra-intro-complete"));
  }
  const sequenceSafety=sequence ? setTimeout(()=>completeIntro(),10000) : 0;

  // Keep the final wording and layout available while dark-section text types.
  function typeDarkSections() {
    const titles = [...document.querySelectorAll('[data-bra-type]')];
    if (!titles.length || reduced.matches || document.hidden) { completeIntro(); return; }
    const supportsHighlight = !!(window.CSS?.highlights && window.Highlight &&
      CSS.supports('selector(::highlight(bra-untyped))'));
    const highlight = supportsHighlight ? new Highlight() : null;
    const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('ru',{granularity:'grapheme'}) : null;
    const pending = new Map(), active = new Set();
    let frame = 0, observer;
    if (highlight) CSS.highlights.set('bra-untyped',highlight);
    for (const title of titles) {
      const walker = document.createTreeWalker(title,NodeFilter.SHOW_TEXT,{
        acceptNode: node => node.data.trim() && !node.parentElement.closest('.brand,.condition-label,a')
          ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
      });
      const chunks = [];
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const letters = segmenter ? [...segmenter.segment(node.data)].map(part => part.segment) : [...node.data];
        chunks.push({node,letters});
      }
      if (!chunks.length) continue;
      const steps = [];
      for (const chunk of chunks) {
        let offset = 0;
        for (const letter of chunk.letters) {
          offset += letter.length;
          steps.push({chunk,offset,letter});
        }
      }
      // Use a real hidden tail on the small intro, independent of highlight repaint timing.
      if (highlight && title!==about) {
        const first=chunks[0].node, last=chunks.at(-1).node;
        const range=document.createRange();
        range.setStart(first,0); range.setEnd(last,last.length);
        highlight.add(range);
        pending.set(title,{title,chunks,steps,range,index:0,nextAt:0});
      } else {
        for (const chunk of chunks) {
          chunk.prefix=document.createTextNode('');
          chunk.tail=document.createElement('span');
          chunk.tail.className='bra-untyped-tail';
          chunk.tail.textContent=chunk.node.data;
          chunk.node.replaceWith(chunk.prefix,chunk.tail);
        }
        pending.set(title,{title,chunks,steps,index:0,nextAt:0});
      }
      title.setAttribute('data-bra-pending','');
    }

    function finish(state,skip=false) {
      if (state.range) highlight.delete(state.range);
      else for (const {tail,prefix,node} of state.chunks) {
        prefix.remove(); tail.replaceWith(node);
      }
      state.title.removeAttribute('data-bra-pending');
      state.title.removeAttribute('data-bra-typing');
      active.delete(state);
      pending.delete(state.title);
      observer?.unobserve(state.title);
      if (sequence && state.title===intro && !skip && pending.has(about)) {
        start(about);
      } else if (state.title===about || (state.title===intro && !pending.has(about))) {
        clearTimeout(sequenceSafety);completeIntro(!skip);
      }
      if (!pending.size) {
        if (highlight) CSS.highlights.delete('bra-untyped');
        reduced.removeEventListener('change',finishAll);
        window.removeEventListener('pagehide',finishAll);
        document.removeEventListener('visibilitychange',onVisibility);
      }
    }
    function finishAll() {
      cancelAnimationFrame(frame);
      frame=0;
      for (const state of pending.values()) finish(state,true);
      completeIntro();
    }
    function onVisibility() { if (document.hidden) finishAll(); }
    function tick(now) {
      frame=0;
      for (const state of active) {
        const rect=state.title.getBoundingClientRect();
        if (!(sequence && state.title===about) && (rect.bottom <= 0 || rect.top >= innerHeight)) { finish(state); continue; }
        if (state.title===intro && state.nextAt<=now) root.removeAttribute("data-bra-arrival");
        while(state.index < state.steps.length && state.nextAt <= now) {
          const {chunk,offset,letter}=state.steps[state.index++];
          if (state.range) state.range.setStart(chunk.node,offset);
          else {
            chunk.prefix.data=chunk.node.data.slice(0,offset);
            chunk.tail.textContent=chunk.node.data.slice(offset);
          }
          if (sequence && state.title===about && state.index===1) root.setAttribute("data-bra-about","");
          if ((state.title===intro || state.title===about) && letter.trim()) sound?.type();
          const pause=/[.!?]/.test(letter)?48:/[,;:—]/.test(letter)?24:0;
          state.nextAt+=(state.title===intro?34:24)+state.index%5*2+pause;
        }
        if(state.index===state.steps.length) finish(state);
      }
      if(active.size) frame=requestAnimationFrame(tick);
    }
    function start(title) {
      const state=pending.get(title);
      if(!state || active.has(state)) return;
      observer?.unobserve(title);
      title.removeAttribute('data-bra-pending');
      title.setAttribute('data-bra-typing','');
      const delay=title===intro && sequence ? (throughOrb ? 400 : 155) : 55;
      state.nextAt=performance.now()+delay;
      active.add(state);
      if(!frame) frame=requestAnimationFrame(tick);
    }
    if (!pending.size) return;
    reduced.addEventListener('change',finishAll);
    document.addEventListener('visibilitychange',onVisibility);
    window.addEventListener('pagehide',finishAll);
    if (sequence && intro) start(intro);
    if (!window.IntersectionObserver) { finishAll(); return; }
    observer=new IntersectionObserver(entries=>{
      for (const entry of entries) if(entry.isIntersecting && entry.intersectionRatio>=.12) start(entry.target);
    },{threshold:.12});
    for (const title of pending.keys()) if (!active.has(pending.get(title)) && !(sequence && title===about)) observer.observe(title);
  }
  typeDarkSections();

  if (document.body.hasAttribute('data-bra-search')) {
    const prompts = ['Как передать финучёт ИИ?', 'Что обсуждают в комьюнити?', 'Сколько стоит вступить?', 'Где посмотреть новости?'];
    const entries = [
      ['Что такое комьюнити', '#community-intro', /комьюнити|сообществ|коллег|самостоятель|поговор|кто|зачем/g],
      ['Как это работает на примере финучёта', '#practice', /финанс|финуч|отч[её]т|свер|сч[её]т|плат[её]ж|пример|кейс|внедр|автоматиз|рутин/g],
      ['Условия участия', 'BRA-Conditions.html', /услови|участи|цен[ауы]|стоимос|стоит|сколько|доступ|вступ|первый день|подписк|оплат|[₽]/g],
      ['Новости комьюнити', 'BRA-News.html', /новост|обновлен|дайджест|анонс/g],
    ];
    const dock = document.createElement('div');
    dock.className = 'bra-site-dock';
    dock.inert = true;
    dock.innerHTML = '<section class="bra-site-results" id="bra-search-results" aria-label="Результаты поиска" hidden>' +
      '<div class="bra-site-results-head"><span role="status"></span><button type="button" aria-label="Закрыть результаты">×</button></div>' +
      '<nav aria-label="Подходящие страницы"></nav></section>' +
      '<form class="bra-site-prompt" role="search" aria-label="Поиск по сайту Business Russia AI">' +
      '<input type="text" inputmode="search" enterkeyhint="search" autocomplete="off" maxlength="240" aria-label="Введите ваш запрос" aria-controls="bra-search-results" placeholder="Введите ваш запрос">' +
      '<button type="submit" aria-label="Найти"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.6" cy="10.6" r="6.1"/><path d="m15.1 15.1 4.5 4.5"/></svg></button></form>';
    const reserve = document.createElement('div');
    reserve.className = 'bra-site-reserve';
    reserve.setAttribute('aria-hidden', 'true');
    document.body.append(reserve, dock);
    const input = dock.querySelector('input');
    const results = dock.querySelector('.bra-site-results');
    const heading = results.querySelector('[role=status]');
    const links = results.querySelector('nav');
    let timer, textIndex = 0, charIndex = 0, deleting = false;
    function stopTyping() { clearTimeout(timer); timer = 0; }
    function typeNext() {
      stopTyping();
      if (!dock.hasAttribute('data-open') || input.value || document.activeElement === input || !results.hidden || document.hidden) return;
      if (reduced.matches) { input.placeholder = prompts[0]; return; }
      const chars = Array.from(prompts[textIndex]);
      if (deleting && charIndex === 0) { deleting = false; textIndex = (textIndex + 1) % prompts.length; timer = setTimeout(typeNext,210); return; }
      charIndex += deleting ? -1 : 1;
      input.placeholder = chars.slice(0,charIndex).join('');
      if (!deleting && charIndex === chars.length) { deleting = true; timer = setTimeout(typeNext,1900); }
      else timer = setTimeout(typeNext,deleting ? 24 : 47);
    }
    function keyboardPosition() {
      const view = window.visualViewport;
      if (!view) return;
      const inset = document.activeElement === input ? Math.max(0,innerHeight-view.height-view.offsetTop) : 0;
      dock.style.setProperty('--bra-keyboard',Math.round(inset)+'px');
      dock.style.setProperty('--bra-vh',Math.round(view.height)+'px');
    }
    input.addEventListener('focus',()=>{stopTyping();input.placeholder='Введите ваш запрос';keyboardPosition();});
    input.addEventListener('blur',()=>{keyboardPosition();typeNext();});
    input.addEventListener('input',()=>{stopTyping();results.hidden=true;});
    document.addEventListener('visibilitychange',typeNext);
    reduced.addEventListener('change',typeNext);
    window.visualViewport?.addEventListener('resize',keyboardPosition);
    window.visualViewport?.addEventListener('scroll',keyboardPosition);
    const close = focus => {
      if (results.hidden) return;
      results.hidden = true;
      if (focus) dock.querySelector('form button').focus({preventScroll:true});
      typeNext();
    };
    results.querySelector('button').addEventListener('click',()=>close(true));
    links.addEventListener('click',event=>{if(event.target.closest('a')) close(false);});
    dock.addEventListener('keydown',e=>{if(e.key==='Escape')close(true);});
    document.addEventListener('pointerdown',e=>{if(!dock.contains(e.target))close(false);});
    dock.querySelector('form').addEventListener('submit',e=>{
      e.preventDefault();
      const query = input.value.trim().toLowerCase();
      if (!query) { input.focus(); return; }
      stopTyping();
      const matches = entries.map(([title,url,pattern])=>({title,url,score:[...query.matchAll(pattern)].length}))
        .filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,4);
      heading.textContent = matches.length ? 'Подходящие разделы' : 'Точного совпадения нет. Можно начать здесь:';
      const choices = matches.length ? matches : entries.slice(0,3).map(([title,url])=>({title,url}));
      links.replaceChildren(...choices.map(({title,url})=>Object.assign(document.createElement('a'),{href:url,textContent:title})));
      results.hidden=false;
      if (matchMedia('(pointer:coarse)').matches && document.activeElement===input) input.blur();
    });
    const practice = document.querySelector('#practice');
    const phone = matchMedia('(hover:none) and (pointer:coarse) and (max-width:600px), (hover:none) and (pointer:coarse) and (max-height:540px)');
    let introComplete = false, dockFrame = 0;
    function updateDock() {
      dockFrame = 0;
      const atPractice = Boolean(practice && phone.matches);
      dock.toggleAttribute('data-practice-dock',atPractice);
      const shouldOpen = introComplete && (!atPractice || (scrollY > 0 && practice.getBoundingClientRect().top <= innerHeight - 28));
      if (shouldOpen === dock.hasAttribute('data-open')) return;
      dock.toggleAttribute('data-open',shouldOpen);
      dock.inert = !shouldOpen;
      if (shouldOpen) typeNext();
      else {
        if (document.activeElement===input) input.blur();
        close(false);
        stopTyping();
      }
    }
    function queueDock() {
      if (!dockFrame) dockFrame = requestAnimationFrame(updateDock);
    }
    const unlockDock = () => { introComplete = true; requestAnimationFrame(queueDock); };
    if (practice) {
      phone.addEventListener('change',queueDock);
      addEventListener('scroll',queueDock,{passive:true});
      addEventListener('resize',queueDock,{passive:true});
    }
    queueDock();
    if (root.hasAttribute('data-bra-sequence')) document.addEventListener('bra-intro-complete',unlockDock,{once:true});
    else unlockDock();
  }

  // Hierarchical links instead of history, so bookmarks and new tabs work too.
  let miniNav, originalBack;
  {
    const area = /^BRA-Integration-([a-z]+)\.html$/i.exec(current);
    let [back, label] = navMap[current] || (area ? [integration,'К направлениям'] : [overview,'На главную']);
    if (current === 'BRA-Integration-Examples.html') {
      try {
        const ref = new URL(document.referrer);
        const areaName = 'BRA-Integration-'+location.hash.slice(1)+'.html';
        if (ref.origin===location.origin && /^BRA-Integration-[a-z]+\.html$/.test(areaName) && ref.pathname.endsWith('/'+areaName)) {
          back=areaName+'#processes'; label='К процессам';
        }
      } catch {}
    }
    originalBack=document.querySelector('main a.back, main a[href^="BRA-Community.html"]');
    if (originalBack && back) originalBack.setAttribute('href',back);
    miniNav=document.createElement('nav');
    miniNav.className='bra-site-nav'; miniNav.inert=true;
    miniNav.setAttribute('aria-label','Навигация по сайту');
    const parent=Object.assign(document.createElement('a'),{href:back});
    parent.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M19 12H5m7-7-7 7 7 7"/></svg>';
    parent.append(label);
    miniNav.append(parent);
    if (back!==overview) miniNav.append(Object.assign(document.createElement('a'),{href:overview,textContent:'Главная'}));
    document.body.append(miniNav);
  }
  const update = () => {
    if (miniNav) {
      const shown = !originalBack || originalBack.getBoundingClientRect().bottom < 12;
      miniNav.inert=!shown;
      miniNav.toggleAttribute('data-open',shown);
    }
  };
  let scheduled=false;
  const requestUpdate=()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;update();});};
  addEventListener('scroll',requestUpdate,{passive:true});
  addEventListener('resize',requestUpdate,{passive:true});
  addEventListener('hashchange',requestUpdate);
  addEventListener('pageshow',requestUpdate);
  update();
})();
