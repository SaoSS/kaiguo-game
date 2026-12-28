'use strict';

(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector) => [...document.querySelectorAll(selector)];
  const headline = $('.topbar');
  const notice = $('.toast');
  let noticeTimer;
  function notify(text) {
    clearTimeout(noticeTimer);
    notice.hidden = false;
    notice.textContent = text;
    noticeTimer = setTimeout(() => { notice.hidden = true; }, 2600);
  }

  const menus = $('#menu-data');
  function expandData() {
    menus.open = true;
  }
  $('[data-open-data]').addEventListener('click', expandData);
  if (location.hash === '#menu-data') expandData();

  const toggle = $('.toc-toggle');
  const contents = $('#contents');
  function showContents(open) {
    contents.classList.toggle('expanded', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', (event) => {
    const opening = !contents.classList.contains('expanded');
    showContents(opening);
    if (opening && event.detail === 0) $('a', contents).focus();
  });
  document.addEventListener('click', (e) => {
    if (!toggle.contains(e.target)) showContents(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && contents.classList.contains('expanded')) {
      showContents(false);
      toggle.focus();
    }
  });
  headline.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !headline.contains(e.relatedTarget)) showContents(false);
  });

  const links = all('.bar nav a');
  const sections = links.map((link) => $(link.hash));
  let current;
  function markSection() {
    const line = headline.offsetHeight + Math.min(160, innerHeight * .22);
    let active = -1;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= line) active = i;
    });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 3) active = sections.length - 1;
    if (active === current) return;
    current = active;
    links.forEach((link, i) => {
      if (i === active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', markSection, {passive: true});
  window.addEventListener('resize', markSection);
  markSection();

  const movie = $('#movie');
  const film = $('#film');
  const pairVideo = $('#pair-video');
  const copyBox = $('#copy-box');
  const shareURL = $('link[rel="canonical"]').href;
  all('[data-copy]').forEach((button) => button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareURL);
      notify('玩法对比链接已复制');
    } catch {
      const input = $('input', copyBox);
      input.value = shareURL;
      copyBox.showModal();
      input.select();
    }
  }));
  all('dialog').forEach((box) => {
    $('[data-close]', box).addEventListener('click', () => box.close());
    box.addEventListener('click', (event) => {
      if (event.target !== box) return;
      const rect = box.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) box.close();
    });
  });
  const clipNotes = {
    rivals: '首败解锁嘲讽徽章。下一局战斗满 60 秒，宿敌跨关偷袭，片中略去等待时间。',
    tea: '茶楼练习场实录。看凤爪抖开肠粉，再看醒狮撞柱与金鼻尖反击。',
    gameplay: '从杭州追到广州、成都。实机剪辑包含练习场、成型配装和为展示招式布置的怪群。',
    relay: '图鉴练习。冲锋的鸡蛋被生菜接住，直线冲撞变成了抛投。',
    crossfire: '图鉴练习。红线锁定后，往两条火线的交点外侧走。',
    mapo: '图鉴练习。嫩豆腐、朝天椒和藤椒串聚到一起，变成挥着双拳的麻婆豆腐。',
    swordsman: '图鉴练习。五花肉、蒜苗和朝天椒合成回锅肉，化身四川双刀客。',
    swallow: '图鉴练习。趁舌头还没卷到目标，打掉它看中的食材。',
    procession: '图鉴练习。折扇落下时看脸谱，判断蛙三爷的下一招。',
    press: '图鉴练习。生菜和鸡蛋被夹住时，留意右下角的餐盒。',
    nose: '先看醒狮王喷出两口，再看厨师趁它咀嚼，贴近金鼻尖打断出招。',
    gong: '练习场实机。舌头撞锣，蛙三爷损失 4% 最大体力，再露出 3 秒破绽。',
  };
  all('[data-film]').forEach((link) => link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !movie.showModal) return;
    event.preventDefault();
    pairVideo.pause();
    const kind = link.dataset.film;
    const title = link.dataset.name;
    $('#film-title').textContent = title;
    $('#film-note').textContent = clipNotes[kind] || '后期流派实机，使用成型配装和专门布置的怪群。';
    const download = $('#save-film');
    download.href = link.href;
    download.download = title + '.mp4';
    film.setAttribute('aria-label', title);
    film.src = link.href;
    movie.showModal();
    film.play().catch(() => { /* 保留原生视频控件，便于手动播放。 */ });
  }));
  film.addEventListener('error', () => {
    if (movie.open && film.error) $('#film-note').textContent = '暂时无法播放，可下载视频查看。';
  });
  movie.addEventListener('close', () => {
    film.pause();
    film.removeAttribute('src');
    film.load();
  });

  // 只画上三角。配对的先后顺序不影响招式。
  const names = {chili:'朝天椒', tofu:'嫩豆腐', pepper:'藤椒串', tallow:'牛油块', garlic:'蒜苗', belly:'五花肉'};
  const foods = Object.keys(names);
  const board = $('#matrix');
  const poster = $('#pair-play');
  const slower = $('.slow');
  const preview = $('.preview');
  const cells = [];
  const labels = [];
  function gridItem(el, row, col) {
    el.style.gridRow = row;
    el.style.gridColumn = col;
    board.append(el);
  }
  foods.forEach((key, i) => {
    for (const top of [true, false]) {
      const face = document.createElement('span');
      const image = new Image(50, 50);
      image.src = '../assets/bashu/art/' + key + '.webp?v=1228city2';
      image.alt = '';
      face.className = 'food';
      face.setAttribute('aria-hidden','true');
      face.append(image, names[key]);
      gridItem(face, top ? 1 : i + 2, top ? i + 2 : 1);
      labels.push({face, i, top});
    }
  });

  function applyRate() {
    const half = slower.getAttribute('aria-pressed') === 'true';
    pairVideo.defaultPlaybackRate = pairVideo.playbackRate = half ? .5 : 1;
  }
  function playPair() {
    const url = poster.href;
    poster.hidden = true;
    pairVideo.poster = $('img', poster).src;
    if (pairVideo.src !== url || pairVideo.error) pairVideo.src = url;
    else pairVideo.currentTime = 0;
    applyRate();
    pairVideo.play().catch((error) => {
      if (pairVideo.src === url && error.name !== 'AbortError' && pairVideo.error) failedClip();
    });
  }
  function failedClip() {
    poster.hidden = false;
    notify('加载失败，请点击重试或转到夜市图鉴');
  }
  pairVideo.addEventListener('error', () => { if (pairVideo.error) failedClip(); });
  poster.addEventListener('click', (e) => {
    e.preventDefault();
    playPair();
    pairVideo.focus({preventScroll: true});
  });
  slower.addEventListener('click', () => {
    const half = slower.getAttribute('aria-pressed') !== 'true';
    slower.setAttribute('aria-pressed', String(half));
    slower.textContent = half ? '恢复原速' : '半速回看';
    playPair();
  });
  function selectPair(index, play) {
    const [a,b,name,attack,escape] = bashuPairs[index];
    const key = 'pair-' + String(index + 1).padStart(2, '0');
    const cell = cells[index];
    for (const item of cells) item.button.setAttribute('aria-pressed', String(item === cell));
    for (const header of labels) header.face.classList.toggle('active', header.i === (header.top ? cell.col : cell.row));
    $('#pair-title').textContent = name;
    $('#pair-cast').textContent = names[a] + ' × ' + names[b];
    $('#pair-attack').textContent = attack;
    $('#pair-escape').textContent = escape;
    $('#full-pair').href = '../#bashu-pairs/' + key;
    pairVideo.setAttribute('aria-label', name + '实机');
    poster.setAttribute('aria-label', '播放' + name);
    poster.href = '../assets/bashu/clips/' + key + '.mp4?v=1228city2';
    $('img',poster).src = '../assets/bashu/covers/' + key + '.webp?v=1228city2';
    if (play) {
      const rect = preview.getBoundingClientRect();
      if (rect.top < headline.offsetHeight - 20 || rect.top + $('.media').offsetHeight > innerHeight) {
        preview.scrollIntoView({block:'start', behavior:'instant'});
      }
      playPair();
    }
  }

  bashuPairs.forEach(([a,b,name], index) => {
    const row = Math.min(foods.indexOf(a), foods.indexOf(b));
    const col = Math.max(foods.indexOf(a), foods.indexOf(b));
    const button = document.createElement('button');
    button.className = row === col ? 'combo twin' : 'combo';
    button.type = 'button';
    button.dataset.key = 'pair-' + String(index + 1).padStart(2,'0');
    button.setAttribute('aria-label', names[a] + '配' + names[b] + '，播放' + name);
    button.setAttribute('aria-controls', 'pair-video pair-story');
    // 六字招式拆成三个词组，窄屏仍显示全名。
    const text = document.createElement('span');
    const lines = name.length === 6 ? name.match(/.{2}/g) : name.length > 3 ? [name.slice(0,2),name.slice(2)] : [name];
    text.textContent = lines.join('\n');
    button.append(text);
    gridItem(button, row + 2, col + 2);
    cells.push({row,col,button});
    button.addEventListener('click', () => selectPair(index,true));
  });
  // 让键盘焦点顺序与表格的可见行列一致。
  [...cells].sort((a,b) => a.row - b.row || a.col - b.col).forEach(({button}) => board.append(button));
  const equation = document.createElement('div');
  equation.className = 'equation';
  equation.setAttribute('aria-hidden','true');
  equation.innerHTML = '<strong>15 <i>+</i> 3</strong><span>种不同的搭配</span>';
  board.append(equation);
  selectPair(2,false);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pairVideo.pause();
      film.pause();
    }
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      const area = entry.target.getBoundingClientRect();
      if (!entry.isIntersecting && (area.bottom < 0 || area.top > innerHeight) && !document.fullscreenElement) pairVideo.pause();
    }).observe(pairVideo);
  }
})();
