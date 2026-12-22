(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const chapters = all('article');
  const sidebar = $('aside');
  const menu = $('.mobile');
  const outline = $('.outline');
  const contents = $('nav', outline);
  const finder = $('.finder');
  const field = $('input', finder);
  const results = $('.results');
  const lightbox = $('.lightbox');
  const searchIndex = [];
  const byId = id => document.getElementById(id);
  const translate = (en, zh) => lang === 'zh' ? zh : en;
  let lang, current, nav, sections, marker;
  let pendingTranslation;
  const paths = {
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 2 2h1"/>',
    done: '<path d="m4 12 5 5L20 6"/>',
    link: '<path d="m10 13 4-4m-6 1-2 2a4.5 4.5 0 0 0 6.4 6.4l3-3M16 14l2-2A4.5 4.5 0 0 0 11.6 5.6l-3 3"/>',
    zoom: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M10 7v6M7 10h6"/>',
  };
  function icon(name) {
    return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
  }

  let noticeTimer;
  function announce(text) {
    const status = $('.notice');
    status.textContent = text;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { status.textContent = ''; }, 1900);
  }

  function copyButton(source, title, showLabel = false) {
    const btn = document.createElement('button');
    const link = source.matches('h2,h3');
    btn.className = link ? 'anchor' : 'copy';
    btn.setAttribute('aria-label', title);
    btn.title = title;
    const initial = icon(link ? 'link' : 'copy') + (showLabel ? title : '');
    btn.innerHTML = initial;
    let restore;
    btn.onclick = async () => {
      const base = /^https?:$/.test(location.protocol) ? location.href : 'https://blinleaf.github.io/spavla/docs/';
      const value = link ? new URL('#' + source.id, base).href : source.textContent;
      try {
        await navigator.clipboard.writeText(value);
        const done = translate('Copied', '已复制');
        btn.innerHTML = icon('done') + (showLabel ? done : '');
        announce(link ? translate('Link copied', '链接已复制') : done);
        clearTimeout(restore);
        restore = setTimeout(() => { btn.innerHTML = initial; }, 1800);
      } catch {
        if (link) {
          window.prompt(title, value);
          return;
        }
        const range = document.createRange();
        range.selectNodeContents(source);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        announce(translate('Text selected. Copy it manually.', '已选中文本，请手动复制'));
      }
    };
    return btn;
  }

  function prepare(article) {
    const zh = article.lang === 'zh';
    const title = $('h1', article).textContent;
    let chunk;
    for (const node of article.children) {
      if (!chunk || node.matches('h2,h3,details')) {
        const heading = $('summary', node) || node;
        chunk = {
          lang: article.lang, title, key: node.id || article.id,
          heading: heading.textContent.trim(), details: ''
        };
        searchIndex.push(chunk);
      } else {
        chunk.details += ' ' + node.textContent.toLowerCase();
      }
    }
    for (const el of all('h2[id],h3[id]', article)) {
      el.append(copyButton(el, zh ? '复制本节链接' : 'Copy section link'));
    }
    for (const task of all('.task', article)) {
      const code = $('code', task);
      task.append(copyButton(code, (zh ? '复制命令 ' : 'Copy command ') + code.textContent));
    }
    for (const pre of all('pre', article)) {
      const box = document.createElement('div');
      const bar = document.createElement('div');
      box.className = 'snippet';
      bar.textContent = ($('code', pre)?.className.replace('language-', '') || 'file').toUpperCase();
      bar.append(copyButton(pre, zh ? '复制' : 'Copy', true));
      pre.before(box);
      box.append(bar, pre);
    }
    for (const zoom of all('.zoom', article)) {
      zoom.insertAdjacentHTML('beforeend', icon('zoom'));
      zoom.onclick = () => {
        const original = $('img', zoom);
        const enlarged = $('img', lightbox);
        enlarged.src = original.src;
        enlarged.alt = original.alt;
        lightbox.setAttribute('aria-label', original.alt);
        $('button', lightbox).setAttribute('aria-label', translate('Close image', '关闭图片'));
        lightbox.showModal();
      };
    }
  }
  chapters.forEach(prepare);
  lightbox.onclick = () => lightbox.close();

  function toggleMenu(open) {
    document.body.classList.toggle('menu-open', open);
    menu.setAttribute('aria-expanded', String(open));
    $('.backdrop').hidden = !open;
    $('main').inert = open;
    if (open) {
      outline.open = false;
      const selected = $('a.active', nav) || $('a', nav);
      selected.focus({preventScroll: true});
      reveal(nav.parentElement, selected);
    }
  }
  menu.onclick = () => toggleMenu(!document.body.classList.contains('menu-open'));
  $('.backdrop').onclick = () => { toggleMenu(false); menu.focus(); };
  matchMedia('(max-width:860px)').addEventListener('change', () => toggleMenu(false));

  function reveal(box, item) {
    if (!item || !box.clientHeight) return;
    const top = item.getBoundingClientRect().top - box.getBoundingClientRect().top;
    if (top < 0 || top + item.offsetHeight > box.clientHeight) {
      box.scrollTop += top - (box.clientHeight - item.offsetHeight) / 2;
    }
  }
  function select(list, id) {
    const old = $('a.active', list);
    const next = $('a[href="#' + id + '"]', list);
    if (old === next) return;
    old?.classList.remove('active');
    old?.removeAttribute('aria-current');
    next?.classList.add('active');
    next?.setAttribute('aria-current', 'location');
    reveal(list === nav ? sidebar : list, next);
  }
  outline.addEventListener('toggle', () => {
    if (outline.open) {
      toggleMenu(false);
      reveal(contents, $('a.active', contents));
    }
  });
  function buildOutline() {
    contents.replaceChildren();
    outline.hidden = sections.length < 2 || current.id.endsWith('-home');
    if (outline.hidden) return;
    for (const el of sections) {
      const a = document.createElement('a');
      a.href = '#' + el.id;
      a.textContent = ($('summary', el) || el).textContent;
      if (el.matches('h3')) a.className = 'nested';
      contents.append(a);
    }
  }

  const offset = () => $('header').offsetHeight + 27;
  const activeSections = () => sections.filter(el => el.getClientRects().length);
  const anchor = () => byId(location.hash.slice(1));
  let width = innerWidth;
  let readingFraction = 0;
  function highlight() {
    const threshold = offset() + 12;
    const visible = activeSections();
    let index = visible.findLastIndex(el => el.getBoundingClientRect().top <= threshold);
    const bottom = document.documentElement.scrollHeight - innerHeight - scrollY <= 2;
    if (bottom && scrollY > 0) {
      const target = visible.indexOf(anchor());
      index = target >= index && target >= 0 ? target : visible.length - 1;
    }
    marker = visible[index] || current;
    const distance = offset() - marker.getBoundingClientRect().top;
    readingFraction = distance > 4 ? Math.min(1, distance / Math.max(1, span(marker))) : 0;
    width = innerWidth;
    const sidebarSection = visible.slice(0, index + 1).reverse().find(el => $('a[href="#' + el.id + '"]', nav));
    select(nav, sidebarSection?.id || current.id);
    select(contents, marker.id);
    $('.language').href = '#' + translate('zh', 'en') + marker.id.slice(2);
  }

  // Keep the same relative position within a long section after changing languages.
  function span(section) {
    const list = activeSections();
    const next = list[list.indexOf(section) + 1];
    return (next || current).getBoundingClientRect()[next ? 'top' : 'bottom'] - section.getBoundingClientRect().top;
  }
  window.addEventListener('click', e => {
    if (!e.target.closest('.language') || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    pendingTranslation = {
      key: $('.language').hash.slice(1),
      fraction: readingFraction,
      expanded: all('details[open]', current).map(d => d.id.slice(2)),
    };
  }, true);

  function route() {
    const fallback = navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
    const target = anchor();
    const next = target?.closest('article') || byId(fallback + '-home');
    const translation = pendingTranslation?.key === target?.id ? pendingTranslation : null;
    pendingTranslation = null;
    if (finder.open) finder.close();
    if (lightbox.open) lightbox.close();
    outline.open = false;
    toggleMenu(false);
    if (current !== next) {
      current = next;
      lang = current.lang;
      document.documentElement.lang = translate('en', 'zh-CN');
      for (const chapter of chapters) chapter.hidden = chapter !== current;
      for (const list of all('aside nav')) list.hidden = list.lang !== lang;
      nav = $('aside nav:not([hidden])');
      for (const n of all('[data-en]')) n.textContent = n.dataset[lang];
      const language = $('.language');
      language.hreflang = translate('zh', 'en');
      $('span', language).textContent = translate('中文', 'English');
      $('.brand').href = '#' + lang + '-home';
      document.title = $('h1', current).textContent + (current.id.endsWith('home') ? '' : ' · SpaVLA');
      menu.setAttribute('aria-label', translate('Menu', '文档目录'));
      $('.backdrop').setAttribute('aria-label', translate('Close menu', '关闭菜单'));
      const name = translate('On this page', '本页目录');
      contents.setAttribute('aria-label', name);
      $('summary', outline).setAttribute('aria-label', name);
      const search = translate('Search docs', '搜索文档');
      for (const el of [$('.search'), finder, field, results]) el.setAttribute('aria-label', search);
      $('form button', finder).setAttribute('aria-label', translate('Close search', '关闭搜索'));
      sections = all('h2[id],h3[id],details[id]', current);
      buildOutline();
    }
    if (translation) {
      for (const detail of all('details', current)) detail.open = translation.expanded.includes(detail.id.slice(2));
    }
    const details = target?.closest('details');
    if (details) details.open = true;
    if (target && current.contains(target) && target !== current) target.scrollIntoView();
    else window.scrollTo(0, 0);
    if (translation?.fraction) window.scrollBy(0, translation.fraction * span(target));
    highlight();
    reveal(sidebar, $('a.active', nav));
  }

  let selectedIndex;
  function choose(index) {
    const options = all('[role=option]', results);
    if (!options.length) return;
    selectedIndex = (index + options.length) % options.length;
    options.forEach((option, i) => option.setAttribute('aria-selected', String(i === selectedIndex)));
    const active = options[selectedIndex];
    field.setAttribute('aria-activedescendant', active.id);
    reveal(results, active);
  }
  function find() {
    const term = field.value.trim().toLowerCase();
    const tokens = term.split(/\s+/);
    const matches = [];
    for (const item of searchIndex) {
      if (item.lang !== lang) continue;
      const heading = item.heading.toLowerCase();
      if (!term && item.title !== item.heading) continue;
      if (!tokens.every(t => heading.includes(t) || item.details.includes(t))) continue;
      const score = heading === term ? 4 : heading.startsWith(term) ? 3 :
        heading.includes(term) ? 2 : Number(tokens.some(t => heading.includes(t)));
      matches.push({...item, score});
    }
    matches.sort((a, b) => b.score - a.score);
    results.replaceChildren();
    field.removeAttribute('aria-activedescendant');
    for (const item of matches.slice(0, 30)) {
      const link = document.createElement('a');
      link.href = '#' + item.key;
      link.id = 'match-' + item.key;
      link.setAttribute('role', 'option');
      link.tabIndex = -1;
      const name = document.createElement('span');
      const start = item.heading.toLowerCase().indexOf(term);
      if (term && start >= 0) {
        const mark = document.createElement('mark');
        mark.textContent = item.heading.slice(start, start + term.length);
        name.append(item.heading.slice(0, start), mark, item.heading.slice(start + term.length));
      } else name.textContent = item.heading;
      if (item.title !== item.heading) {
        const small = document.createElement('small');
        small.textContent = item.title;
        link.append(small);
      }
      link.append(name);
      results.append(link);
    }
    results.scrollTop = 0;
    $('.empty').hidden = Boolean(matches.length);
    $('.empty').textContent = translate('No matches. Try another keyword.', '没有匹配的内容，换个关键词试试。');
    choose(0);
  }
  $('.search').onclick = () => {
    toggleMenu(false);
    outline.open = false;
    field.value = '';
    field.placeholder = translate('Search topics, files or commands', '搜索章节、文件或命令');
    finder.showModal();
    find();
    field.focus();
  };
  $('form button', finder).onclick = () => finder.close();
  finder.onclick = e => { if (e.target === finder) finder.close(); };
  field.oninput = find;
  field.onkeydown = e => {
    if (e.isComposing) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      $('[aria-selected=true]', results)?.click();
    } else if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault();
      choose(selectedIndex + (e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'Escape') {
      e.preventDefault();
      finder.close();
    }
  };
  document.addEventListener('keydown', e => {
    if (e.isComposing || finder.open || lightbox.open) return;
    if (e.key === 'Escape') {
      if (outline.open) {
        outline.open = false;
        $('summary', outline).focus();
      } else if (document.body.classList.contains('menu-open')) {
        toggleMenu(false);
        menu.focus();
      }
    }
    if (e.key === '/' || (e.key === 'k' && (e.metaKey || e.ctrlKey))) {
      e.preventDefault();
      $('.search').click();
    }
  });
  document.addEventListener('click', e => {
    if (!outline.contains(e.target)) outline.open = false;
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (a.hash === location.hash) {
      e.preventDefault();
      route();
    }
  });
  document.addEventListener('focusin', e => {
    if (!outline.contains(e.target)) outline.open = false;
  });
  let scheduled = false;
  function update() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      if (width !== innerWidth && marker !== current && marker.getClientRects().length) {
        const delta = marker.getBoundingClientRect().top - offset() + readingFraction * span(marker);
        window.scrollBy(0, delta);
      }
      highlight();
    });
  }
  window.addEventListener('hashchange', route);
  window.addEventListener('scroll', update, {passive:true});
  window.addEventListener('resize', update);
  history.scrollRestoration = 'manual';
  route();
  const initialY = scrollY;
  document.fonts.ready.then(() => {
    const el = anchor();
    if (scrollY === initialY && current.contains(el) && current !== el) el.scrollIntoView();
    highlight();
  });
})();
