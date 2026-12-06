// All suggestions and section matching run in the current page; no requests or storage.
(() => {
  const overview = 'BRA-Minimal.html#directions';
  const integration = 'BRA-Integration.html#automation';
  const communityClose = 'BRA-Community.html#join-actions';
  const navMap = {
    'BRA-Community.html': [overview, 'На главную'],
    'BRA-Integration.html': [overview, 'На главную'],
    'BRA-News.html': [communityClose, 'В комьюнити'],
    'BRA-Conditions.html': [communityClose, 'В комьюнити'],
    'BRA-Integration-Examples.html': [integration, 'К направлениям'],
  };
  const prompts = [
    'Как передать финучёт ИИ?',
    'Как не терять заявки?',
    'Как быстрее сверять счета?',
    'Как разобрать отклики?',
    'Как собрать задачи со встреч?',
    'Как снять рутину с команды?',
  ];
  const entries = [
    ['Финансы', 'BRA-Integration-finance.html', /финанс|финуч|отч[её]т|свер|платеж|платёж|поступлен|pnl|p&l/g],
    ['Продажи', 'BRA-Integration-sales.html', /продаж|заяв|лид|воронк|crm|црм|ответ.+клиент/g],
    ['Маркетинг', 'BRA-Integration-marketing.html', /маркетинг|реклам|контент|канал|продвижен/g],
    ['Документация', 'BRA-Integration-documents.html', /договор|документ|сч[её]т|реквизит|(?:^|\s)акт|согласован/g],
    ['Дизайн', 'BRA-Integration-design.html', /дизайн|креатив|визуал|макет|карточк.+товар/g],
    ['Управление', 'BRA-Integration-ops.html', /управлен|созвон|встреч|дедлайн|срок|оперативк|договор[её]нност/g],
    ['Найм и адаптация', 'BRA-Integration-hr.html', /найм|рекрут|отклик|резюме|онбординг|адаптац|ваканс/g],
    ['Рабочее пространство', 'BRA-Integration-workspace.html', /рабоч.+пространств|баз[аеуы].+знани|регламент|рутин|сотрудник|команд/g],
    ['Комьюнити', 'BRA-Community.html', /комьюнити|сообществ|коллег|самостоятель|поговор|вступи|чат/g],
    ['Условия участия', 'BRA-Conditions.html', /услови|участи|цен[ауы]|стоимост|доступ.+чат|первый день|подписк.+чат/g],
    ['Примеры автоматизации', 'BRA-Integration-Examples.html', /пример|кейс/g],
    ['Интеграция ИИ', integration, /внедр|автоматиз|интегр|под ключ|нейросотрудник/g],
  ];
  const current = location.pathname.split('/').pop();
  const directions = document.querySelector('#directions');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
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
  const heroOrb = directions && document.querySelector('.hero-orb');
  function revealDock() {
    if (dock.hasAttribute('data-open')) return;
    dock.inert = false;
    dock.setAttribute('data-open','');
    typeNext();
  }
  if (heroOrb) {
    heroOrb.addEventListener('orb-rise',revealDock,{once:true});
    heroOrb.addEventListener('orb-ready',revealDock,{once:true});
    // The CTA publishes its fallback state if the orb can't animate.
    const hero = heroOrb.closest('.hero');
    const onFallback = new MutationObserver(() => {
      if (hero.hasAttribute('data-cta-ready')) revealDock();
      if (dock.hasAttribute('data-open')) onFallback.disconnect();
    });
    onFallback.observe(hero,{attributes:true,attributeFilter:['data-cta-ready']});
  }
  function activation() {
    if (!directions || !heroOrb || reduced.matches ||
        location.hash === '#directions' || heroOrb.hasAttribute('data-rising') ||
        heroOrb.dataset.state === 'docked' ||
        directions.getBoundingClientRect().top <= Math.max(12,innerHeight * .06)) {
      revealDock();
    }
  }
  reduced.addEventListener('change',activation);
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
    const choices = matches.length ? matches : [{title:'Примеры автоматизации',url:'BRA-Integration-Examples.html'},{title:'Комьюнити',url:'BRA-Community.html'}];
    links.replaceChildren(...choices.map(({title,url})=>Object.assign(document.createElement('a'),{href:url,textContent:title})));
    results.hidden=false;
    if (matchMedia('(pointer:coarse)').matches && document.activeElement===input) input.blur();
  });

  // Hierarchical links instead of history, so bookmarks and new tabs work too.
  let miniNav, originalBack;
  if (!directions) {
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
    activation();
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
