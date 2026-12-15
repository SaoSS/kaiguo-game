'use strict';

const find = (selector, parent = document) => parent.querySelector(selector);
const all = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const nav = find('#nav');
const menu = find('.menu');
const links = all('nav a');
const sections = links.map((link) => find(link.hash));

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
  find('use', menu).setAttribute('href', open ? '#i-close' : '#i-menu');
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', (event) => {
  const open = !nav.classList.contains('open');
  toggleMenu(open);
  if (open && event.detail === 0) links[0].focus();
});
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target) && nav.classList.contains('open')) toggleMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
nav.addEventListener('keydown', (event) => {
  if (!nav.classList.contains('open') || event.key !== 'Tab') return;
  if ((event.target === links.at(-1) && !event.shiftKey) || (event.target === links[0] && event.shiftKey)) {
    event.preventDefault();
    toggleMenu(false);
    menu.focus();
  }
});
let currentSection;
function updateNav() {
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3;
  const index = atEnd
    ? links.length - 1
    : sections.findLastIndex(
        (section) =>
          section.getBoundingClientRect().top <=
          Math.max(window.innerHeight * 0.28, 155, Math.min(225, window.innerWidth * 0.14)),
      );
  if (currentSection === index) return;
  currentSection = index;
  links.forEach((link) => link.removeAttribute('aria-current'));
  links[Math.max(0, index)].setAttribute('aria-current', 'location');
}
window.addEventListener('scroll', updateNav, { passive: true });
window.addEventListener('resize', updateNav);
updateNav();

const music = find('#music');
const audioButton = find('.audio-toggle');
const movieDialog = find('#movie-dialog');
const player = find('#player');
const comboPlayer = find('#combo-player');
const toast = find('.toast');
let toastTimer;
function notify(text) {
  clearTimeout(toastTimer);
  toast.textContent = text;
  toast.hidden = false;
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3000);
}
function setMusic(enabled) {
  document.body.classList.toggle('sound-on', enabled);
  audioButton.setAttribute('aria-pressed', String(enabled));
  const label = enabled ? '暂停游戏音乐' : '播放游戏音乐';
  audioButton.setAttribute('aria-label', label);
  audioButton.title = label;
  if (enabled) {
    music.volume = 0.35;
    music.play().catch((error) => {
      if (error.name === 'AbortError') return;
      setMusic(false);
      notify('音乐未能播放，请稍后重试');
    });
  } else music.pause();
}
audioButton.addEventListener('click', () => setMusic(!document.body.classList.contains('sound-on')));

const movies = {
  frenzy: [
    '四大厨轮番清场 · 大成集锦',
    '旋风刀开路，外卖车甩尾，猫王从天而降，最后一整盒暗黑料理一起炸！实机分段录制，使用进化配装和专门布置的怪群。',
  ],
  uncle: [
    '暴走翘胡大叔 · 旋风刀卷进火海',
    '黑洞磁吸锅把食材聚到一起，双刃旋风刀横切过去。再踩着风火滑轮鞋，一头扎进下一群怪。',
  ],
  rider: [
    '疯狂外卖小哥 · 跑车与坦克',
    '先看跑车掉头，风刃和尾焰扫过追兵。再换重装路线，开着外卖小坦克从正面冲进去！',
  ],
  cat: ['暴躁肥橘猫 · 猫王重砸', '罐头一落地，猫王一屁股砸进怪堆。换条进化路线，整支猫大军一起扑上去！'],
  dark: [
    '魔性包子脸 · 整盒齐爆',
    '太阳蛋接连炸开，培根堡把两边的追兵吸进黑洞。攒满保温盒，再把整盒暗黑料理一起引爆！',
  ],
  gameplay: ['骑手迎战霸王大公鸡', '看大叔闪过培根横扫，肥橘猫躲开生菜抛蛋，再看厨具升级和骑手迎战霸王大公鸡。'],
  cats: [
    '猫王重砸与猫群冲锋',
    '召回吃饱的小猫，看它们合体。进化成巨无霸猫王可以跃起重砸，换成流浪猫大军则会列队冲锋。',
  ],
  sandwich: ['借怪做菜', '吐司夹菜、冲断蛋清、诱倒汉堡塔，最后看大公鸡投篮。练习与首领场景分段录制，无声。'],
  combos: ['培根横扫与食材组合技', '先看培根的横扫，再看它遇上搭档会出什么招。片段取自练习模式，无声。'],
};
const picker = find('.reel-picker');
const chapters = all('button', picker);
all('[data-movie]').forEach((button) =>
  button.addEventListener('click', () => {
    const key = button.dataset.movie;
    const [title, description] = movies[key];
    picker.hidden = !chapters.some((chapter) => chapter.dataset.movie === key);
    chapters.forEach((chapter) => chapter.setAttribute('aria-pressed', String(chapter.dataset.movie === key)));
    find('#movie-title').textContent = title;
    find('#movie-desc').textContent = description;
    music.pause();
    player.poster = 'assets/video/' + key + '.jpg';
    player.src = 'assets/video/' + key + '.mp4';
    player.setAttribute('aria-label', title);
    if (!movieDialog.open) movieDialog.showModal();
    player.play().catch(() => {
      /* Native controls support tap-to-play browsers. */
    });
  }),
);
movieDialog.addEventListener('close', () => {
  player.pause();
  player.removeAttribute('src');
  player.load();
  if (document.body.classList.contains('sound-on')) setMusic(true);
});
all('dialog').forEach((dialog) => {
  find('.close', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      dialog.close();
  });
});

const builds = [
  [
    ['风火滑轮鞋 ＋ 暴风吸油烟机', '朝食材堆冲刺。脚下的辣雾减速、灼伤追兵，周围掉落的食材同时被吸进菜篮。'],
    ['加一张爆炒加急令', '等怪物追上来，刚好出锅！冲击波震开周围的小怪，给你腾出下一次冲刺的空间。'],
    ['再借一辆蔬菜车', '找准角度，用锅铲把场上的蔬菜车拍进怪群。车停了，追上去还能接着拍。'],
  ],
  [
    ['一辆滑板车开局', '骑手全程不带厨具。先把怪引到车尾，再按空格开氮气，一边拉开距离，一边用尾喷打追兵。'],
    [
      '极速路线 · 外卖跑车',
      '连起步的橘子滑板车在内，集齐四辆速度车。10 级起留意进化卡，加速时能甩出追踪风刃，还能沿路铺火。',
    ],
    [
      '重装路线 · 外卖小坦克',
      '凑够四辆车，其中至少两辆是防御车。10 级起有机会选到坦克进化卡，车头能碾开怪群，侧后方仍要小心。',
    ],
  ],
  [
    ['生菜卷喂饱猫群', '用两份生菜做一卷，自己回血，每只猫的饱腹值加 1。等同品种、同体型的小猫吃饱，就可以合体了。'],
    [
      '按住召回，松手投罐',
      '按住空格把猫叫回来，合体成功后全帮狂暴 4 秒。移动瞄准，松开空格扔罐头，猫群就会扑向落点。',
    ],
    ['养一只猫王，还是带一支大军？', '巨无霸猫王能跃起重砸，震开围兵。选择流浪猫大军，投罐后最多能排成五列冲锋。'],
  ],
  [
    ['残血怪也能入锅', '汤勺泼汤拖慢敌人。靠近残血怪把它吸进锅里，攒满一锅，大肉丸就会滚出去。'],
    ['两颗蛋，连爆三次', '留两颗鸡蛋做核爆焦炭太阳蛋。把追兵引成一团再按 F 扔出去，三次爆炸的范围一次比一次大。'],
    ['培根堡也能吸怪', '生菜、鸡蛋加培根，到了包子脸手里就成了暗黑黑洞培根堡。先把附近的怪吸到一起，再一口气引爆。'],
  ],
];
const buildDialog = find('#build-dialog');
const cards = all('.build');
const soloButtons = chapters.slice(1);
let chosenBuild = 0;
function selectBuild(index) {
  chosenBuild = (index + builds.length) % builds.length;
  const card = cards[chosenBuild];
  const name = find('h3', card).textContent;
  const hero = find('.person', card);
  buildDialog.className = card.classList[1];
  find('#build-title').textContent = name;
  const solo = soloButtons[chosenBuild];
  find('#watch-build').dataset.movie = solo.dataset.movie;
  find('#watch-build span').textContent = '看' + solo.textContent.trim() + '清场';
  find('#build-character').textContent = (chosenBuild === 0 ? '推荐 · ' : '') + hero.alt;
  find('.build-banner img').src = hero.src;
  find('.tactics').replaceChildren(
    ...builds[chosenBuild].map(([label, text], step) => {
      const group = document.createElement('div');
      const title = document.createElement('h3');
      const number = document.createElement('span');
      number.textContent = '0' + (step + 1);
      title.append(number, label);
      const body = document.createElement('p');
      body.textContent = text;
      group.append(title, body);
      return group;
    }),
  );
  find('.pager span').textContent = chosenBuild + 1 + ' / ' + builds.length;
  buildDialog.scrollTop = 0;
}
all('[data-build]').forEach((button) =>
  button.addEventListener('click', () => {
    selectBuild(Number(button.dataset.build));
    buildDialog.showModal();
  }),
);
all('[data-step]').forEach((button) =>
  button.addEventListener('click', () => selectBuild(chosenBuild + Number(button.dataset.step))),
);
buildDialog.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') selectBuild(chosenBuild - 1);
  if (event.key === 'ArrowRight') selectBuild(chosenBuild + 1);
});

const recipes = [
  [
    '滑蛋三明治',
    ['lettuce', 'egg'],
    '接下来的 8 秒，出手更快。',
    '全帮一起加攻速，趁热围攻。',
    '做成仰望星空臭蛋弹，散射六颗臭蛋。',
  ],
  [
    '豪华培根堡',
    ['lettuce', 'egg', 'bacon'],
    '回血，再获得 8 秒减伤。',
    '减伤期间，猫群不会饿。',
    '做成暗黑黑洞培根堡，把怪吸过来再炸开。',
  ],
  [
    '爆浆煎蛋',
    ['egg', 'egg'],
    '震退身边的敌人，给自己解围。',
    '猫群一起震地，每只猫都能震伤附近的怪。',
    '做成核爆焦炭太阳蛋，扔出去连爆三次。',
  ],
  [
    '脆爽生菜卷',
    ['lettuce', 'lettuce'],
    '吃一卷，回复 25 点体力。',
    '自己回血，全帮饱腹值加 1。',
    '做成生化臭菜卷，放出一团持续伤怪的毒雾。',
  ],
];
const materialNames = { lettuce: '生菜', egg: '鸡蛋', bacon: '培根' };
function selectDish(index) {
  const [title, ingredients, ...outcomes] = recipes[index];
  all('[data-dish]').forEach((button) =>
    button.setAttribute('aria-pressed', String(Number(button.dataset.dish) === index)),
  );
  const lineup = find('.ingredients');
  lineup.replaceChildren();
  ingredients.forEach((material, i) => {
    const img = document.createElement('img');
    img.src = 'assets/art/' + material + '_mob.webp';
    img.alt = materialNames[material];
    img.width = img.height = 70;
    if (i) lineup.append('＋');
    lineup.append(img);
  });
  find('.cooked h4').textContent = title;
  find('.servings').replaceChildren(
    ...outcomes.map((outcome, i) => {
      const row = document.createElement('p');
      const chef = document.createElement('b');
      chef.textContent = ['翘胡大叔', '肥橘猫', '包子脸'][i];
      row.append(chef, outcome);
      return row;
    }),
  );
}
all('[data-dish]').forEach((button) =>
  button.addEventListener('click', () => selectDish(Number(button.dataset.dish))),
);
selectDish(0);

const comboNotes = {
  toss: ['生菜举起鸡蛋，瞄着你站的位置抛过去。', '趁生菜举蛋时打断它。蛋已经飞出去？等红圈锁定，再闪开。'],
  bowl: [
    '培根顶着鸡蛋往前冲，一路撞翻挡道的怪。',
    '把追兵带到蛋盾的冲锋路线上，再横着躲开。撞倒三只怪，搭档俩也会晕。',
  ],
  sling: [
    '培根把自己拉成弹弓，准备把生菜射向你。',
    '可以像画面里那样横移躲开。也可以趁蓄力踩进培根背后的金圈，把生菜反弹回去！',
  ],
};
let comboVisible = false;
let comboPaused = reducedMotion.matches;
function syncCombo() {
  if (!comboVisible || document.hidden || find('dialog[open]')) {
    comboPlayer.pause();
    return;
  }
  if (!comboPlayer.hasAttribute('src')) comboPlayer.src = 'assets/video/toss.mp4';
  if (!comboPaused) comboPlayer.play().catch(() => {});
}
const comboObserver = new IntersectionObserver(
  (entries) => {
    comboVisible = entries[0].intersectionRatio >= 0.15;
    syncCombo();
  },
  { threshold: 0.15, rootMargin: '-90px 0px 0px' },
);
comboObserver.observe(comboPlayer);
document.addEventListener('visibilitychange', syncCombo);
comboPlayer.addEventListener('pause', () => {
  if (comboVisible && !document.hidden && !find('dialog[open]') && comboPlayer.paused && comboPlayer.currentTime > 0)
    comboPaused = true;
});
comboPlayer.addEventListener('play', () => {
  comboPaused = false;
});
reducedMotion.addEventListener('change', () => {
  comboPaused = reducedMotion.matches;
  if (comboPaused) comboPlayer.pause();
  else syncCombo();
});
const teaser = find('#teaser');
const teaserToggle = find('.teaser-toggle');
let teaserVisible = false;
let teaserPaused = reducedMotion.matches || navigator.connection?.saveData;
function syncTeaser() {
  if (!teaserVisible || document.hidden || find('dialog[open]') || teaserPaused) {
    teaser.pause();
    return;
  }
  if (!teaser.hasAttribute('src')) teaser.src = 'assets/video/teaser.mp4';
  teaser.play().catch(() => {
    // The poster and full-movie button also work when autoplay is blocked.
  });
}
const teaserObserver = new IntersectionObserver(
  ([entry]) => {
    teaserVisible = entry.intersectionRatio >= 0.2;
    syncTeaser();
  },
  { threshold: 0.2, rootMargin: '-90px 0px 0px' },
);
teaserObserver.observe(teaser);
teaser.addEventListener('playing', () => {
  teaserToggle.hidden = false;
});
teaserToggle.addEventListener('click', () => {
  teaserPaused = !teaserPaused;
  find('use', teaserToggle).setAttribute('href', teaserPaused ? '#i-play' : '#i-pause');
  teaserToggle.setAttribute('aria-label', teaserPaused ? '继续集锦预览' : '暂停集锦预览');
  syncTeaser();
});
reducedMotion.addEventListener('change', () => {
  teaserPaused = reducedMotion.matches || navigator.connection?.saveData;
  teaserToggle.hidden = true;
  find('use', teaserToggle).setAttribute('href', '#i-pause');
  teaserToggle.setAttribute('aria-label', '暂停集锦预览');
  syncTeaser();
});
document.addEventListener('visibilitychange', syncTeaser);
const modalObserver = new MutationObserver(() => {
  syncCombo();
  syncTeaser();
});
all('dialog').forEach((dialog) => modalObserver.observe(dialog, { attributes: true, attributeFilter: ['open'] }));
all('[data-combo]').forEach((button) =>
  button.addEventListener('click', () => {
    const key = button.dataset.combo;
    all('[data-combo]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    all('#combo-note span').forEach((span, i) => {
      span.textContent = comboNotes[key][i];
    });
    comboPlayer.setAttribute('aria-label', button.children[1].textContent + '实机片段');
    comboPlayer.poster = 'assets/video/' + key + '.jpg';
    comboPlayer.src = 'assets/video/' + key + '.mp4';
    comboPaused = false;
    comboPlayer.play().catch(() => {});
  }),
);

const share = find('#share-dialog');
const copy = find('#copy');
const localFile = location.protocol === 'file:';
const lan = /^(?:localhost$|127\.|10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(location.hostname);
const shareUrl = new URL(location.href);
shareUrl.hash = '';
shareUrl.search = '';
if (localFile) {
  const posterLink = find('#share-dialog a');
  posterLink.removeAttribute('download');
  posterLink.target = '_blank';
  posterLink.rel = 'noopener';
  posterLink.innerHTML = '<svg class="icon"><use href="#i-arrow"/></svg>打开海报';
}
find('.share').addEventListener('click', () => {
  find('span', copy).textContent = localFile ? '复制介绍' : '复制链接';
  find('.share-hint').textContent = localFile
    ? '打开海报后，可长按或右键保存原图。'
    : lan
      ? '这是本地预览地址，建议保存海报分享给其他网络的朋友。'
      : '把游戏分享给朋友，一起挑流派。';
  share.showModal();
});
copy.addEventListener('click', async () => {
  const text = localFile ? '《开锅！食材大暴走》\n' + find('meta[name=description]').content : shareUrl.href;
  let success = false;
  try {
    await navigator.clipboard.writeText(text);
    success = true;
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.style.cssText = 'position:absolute;left:0;bottom:0;width:1px;height:1px;opacity:0';
    share.append(field);
    field.select();
    try {
      success = document.execCommand('copy');
    } catch {}
    field.remove();
    copy.focus();
  }
  if (success) {
    find('span', copy).textContent = '已复制';
    find('.share-hint').textContent = localFile
      ? '游戏介绍已复制。'
      : lan
        ? '链接已复制，限当前预览网络访问。'
        : '游戏链接已复制。';
  } else find('.share-hint').textContent = text;
});
