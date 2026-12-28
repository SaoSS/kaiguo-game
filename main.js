'use strict';

const mediaUrl = (path) => path + '?v=1228city2';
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
  updateMusicTrack();
}
window.addEventListener('scroll', updateNav, { passive: true });
window.addEventListener('resize', updateNav);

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
// Reuse the same player and the visitor's sound preference throughout the guide.
function updateMusicTrack() {
  const active = links[currentSection]?.hash;
  const city = active === '#cities' || active === '#combos' ? find(active).dataset.city : '';
  const night = active === '#bashu-guide' || city === 'bashu';
  const boss = night && find('.night-desk').dataset.page === 'frog';
  const src = night ? (boss ? 'assets/bashu/changing-faces.m4a' : 'assets/bashu/street.m4a') : city === 'tea' ? 'assets/tea.m4a' : 'assets/wok-hop.m4a';
  if (music.getAttribute('src') === src) return;
  music.src = src;
  const name = night ? (boss ? '《变脸登场》' : '《开市锣》') : city === 'tea' ? '广府茶楼音乐' : '游戏音乐';
  music.dataset.title = name;
  setMusic(document.body.classList.contains('sound-on'));
}
function setMusic(enabled) {
  document.body.classList.toggle('sound-on', enabled);
  audioButton.setAttribute('aria-pressed', String(enabled));
  const label = (enabled ? '暂停' : '播放') + (music.dataset.title || '游戏音乐');
  audioButton.setAttribute('aria-label', label);
  audioButton.title = label;
  if (enabled && !movieDialog.open) {
    music.volume = 0.35;
    music.play().catch((error) => {
      if (error.name === 'AbortError') return;
      setMusic(false);
      notify('音乐未能播放，请稍后重试');
    });
  } else music.pause();
}
audioButton.addEventListener('click', () => setMusic(!document.body.classList.contains('sound-on')));

const route = find('#cities');
const stops = all('.route-signs a', route);
function selectCity(hash) {
  if (hash === '#preview') hash = '#bashu';
  if (!stops.some((link) => link.hash === hash)) return;
  route.dataset.city = hash.slice(1);
  stops.forEach((link) => {
    const selected = link.hash === hash;
    if (selected) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
    document.getElementById(link.getAttribute('aria-controls')).hidden = !selected;
  });
  updateMusicTrack();
}
function revealTarget(hash) {
  selectCity(hash);
  let book;
  if (hash.startsWith('#bashu-')) book = find('#bashu-guide');
  if (hash === '#boss' || hash === '#glutton') book = find('.boss-book');
  if (hash === '#effects') book = find('#effects');
  if (book) book.open = true;
}
// Expand before the browser resolves a fragment, including a second click on the same destination.
all('a[href^="#"]').forEach((link) => link.addEventListener('click', (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
  revealTarget(link.hash);
}));
window.addEventListener('hashchange', () => {
  revealTarget(location.hash);
  if (location.hash === '#glutton') find('#glutton').scrollIntoView();
});
all('details').forEach((book) => book.addEventListener('toggle', updateNav));
revealTarget(location.hash);
updateNav();

const nightMovies = {
  bashu: ['第三关 · 成都巴蜀夜市', '朝天椒点着牛油，麻婆豆腐挥起重拳。等蛙三爷伸出长舌，站到铜锣前，最后一刻再闪开！', 'highlights'],
  gold: ['蛙三爷 · 金脸连招', '嫩豆腐让他学会喷射，牛油用来铺路，朝天椒负责点火。想少躲一招，就先打掉他正要吞的那只怪。', 'gold'],
};
const movies = {
  ...nightMovies,
  journey: ['三城开锅 · 30 秒实机', '杭州借吐司做早餐，广州引醒狮撞柱，成都和蛙三爷抢豆腐。取自开发版实机和练习场，配装与怪群按演示布置。'],
  nose: ['采青吐福 · 往前一步试试', '前半段闪开两口，后半段躲过落脚，趁醒狮王咀嚼时贴近金鼻尖。两口都能打断，还有三秒空当可以反击。每场只能成功一次。'],
  tea: ['第二关 · 广州广府茶楼', '凤爪把肠粉抖成一把扇，趁预警还没变红，踩进碎片的金圈就能打断合招。醒狮王撞柱会眩晕，咀嚼时的金鼻尖每场只能碰一次。'],
  press: ['吐司夹菜 · 杭州汉堡街', '带上滑蛋三明治的菜谱，引生菜和鸡蛋进黄油印。餐盒记得留个空位，别把自己夹进去！'],
  complete: ['四大厨大成集锦 · 44 秒', '翘胡大叔四厨具齐发，骑手轮流开赤焰超跑和小坦克，肥橘猫召集猫群，包子脸引爆整盒暗黑料理。成型配装与怪群按演示布置。'],
  rivals: ['宿敌追击 · 滚蛋追到了夜市', '汉堡街被滚蛋击杀，下一局它在巴蜀夜市偷袭。正式战斗满 60 秒才会出现粉色预警圈，片中略去等待时间。'],
  spit: [
    '暴食黑粉小鸡 · 吐怪炮慢放',
    '盯住地上的红圈。小鸡蓄力时会预判你的走位，怪一飞出来，落点就锁定了。在备菜时按 F2，可以练习拆招。',
  ],
  uncle: [
    '暴走翘胡大叔 · 旋风刀卷进火海',
    '贪吃连环锅把食材聚到一起，双刃旋风刀横切过去。再踩着风火滑轮鞋，一头扎进下一群怪。',
  ],
  rider: [
    '疯狂外卖小哥 · 赤焰超跑与小坦克',
    '赤焰超跑掉头一喷，风刃扫过追兵。再换重装路线，开着外卖小坦克从正面冲进去！',
  ],
  cat: ['暴躁肥橘猫 · 猫王重砸', '松开空格，猫王就往怪物最密集的地方重砸。换条进化路线，整支猫大军一起扑上去！'],
  dark: [
    '魔性包子脸 · 整盒齐爆',
    '太阳蛋接连炸开，培根堡把追兵吸进黑洞。拿到「满盒暗黑齐爆」，装满餐盒就能一次扔出所有料理！',
  ],
  gameplay: ['骑手迎战霸王大公鸡', '外卖小哥开着赤焰超跑穿过篮球雨，避开旋转暴扣，再把后仰三分引进蛋壳。'],
  cats: [
    '猫王重砸与猫群冲锋',
    '看小猫合体，再看两条进化路线。巨无霸猫王跃起重砸，流浪猫大军列队冲锋。',
  ],
  sandwich: ['借怪做菜', '先引吐司夹出滑蛋三明治，再用爆浆番茄和汉堡塔反拍做出豪华培根堡。菜谱要带对，餐盒里也得留一格。'],
  relay: ['滚蛋接抛 · 汉堡街实机', '留意那颗冲过去的鸡蛋。生菜接住它，地上的直线预警就变成了脚下的红圈。片段录自练习场。'],
  combos: ['培根横扫与食材组合技', '先看培根的横扫，再看它遇上搭档会出什么招。取自练习场，部分动作慢放。'],
};
const picker = find('.reel-picker');
const chapters = all('button', picker);
const clipSteps = find('.clip-steps');
function openFilm(title, description, path, cover, chapter = '') {
  const active = chapters.find((item) => item.dataset.movie === chapter);
  picker.hidden = !active;
  if (active) {
    const tour = active.hasAttribute('data-tour');
    picker.setAttribute('aria-label', tour ? '切换三城实机' : '切换大厨实机');
    chapters.forEach((item) => {
      item.hidden = item.hasAttribute('data-tour') !== tour;
      item.setAttribute('aria-pressed', String(item === active));
    });
  }
  clipSteps.hidden = !!chapter;
  find('#movie-title').textContent = title;
  find('#movie-desc').textContent = description;
  music.pause();
  player.poster = mediaUrl(cover);
  player.src = mediaUrl(path + '.mp4');
  player.setAttribute('aria-label', title);
  if (!movieDialog.open) movieDialog.showModal();
  player.play().catch(() => { /* 保留系统播放控件 */ });
}
all('[data-movie]').forEach((button) =>
  button.addEventListener('click', () => {
    const key = button.dataset.movie;
    const [title, description, nightClip] = movies[key];
    if (key === 'journey') {
      openFilm(title, description, 'compare/gameplay', 'assets/video/journey.jpg', key);
      return;
    }
    const path = nightClip ? 'assets/bashu/clips/' + nightClip : 'assets/video/' + key;
    openFilm(title, description, path, nightClip ? 'assets/bashu/covers/' + nightClip + '.webp' : path + '.jpg', key);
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
    ['开局挑一把厨具', '锅铲、菜刀、平底锅、喷火枪，任选一把起手。升到四星，再凑齐两种不同的对应配件，就能进化。'],
    ['拿怪物打保龄球', '试试锅铲配「震荡铁拳套」和「爆炒加急令」。进化成重铁保龄铲后，拍飞的怪能撞晕身后的同伴。'],
    ['同系配件继续拿', '重复的配件也能叠专精，每级给对应厨具增伤 14%，最多五级。进化后，专精达到四级再加 35%。'],
  ],
  [
    ['从滑板车起步', '骑手不带厨具。按空格或 Shift 开氮气，冲刺时撞怪不扣血和盾。10 级起满足条件可抽进化金卡，一局只能进化一次。'],
    [
      '极速路线 · 赤焰超跑',
      '靠速度车、尾翼和涡轮把永久移速提到 15 米/秒。临时加速不算。进化后三连喷，进入 2 秒超音速。集齐点火线圈和增压油泵，喷气时还能留下火圈。',
    ],
    [
      '重装路线 · 暴走外卖小坦克',
      '选防御车和保险杠，把吨位堆到 1.45。喷气时撞开前排小怪，喷气结束后震地、三炮齐射。装备「越撞越硬」，直接撞死小怪或精英还能回盾。',
    ],
  ],
  [
    ['吃怪长大，饿了回家', '小猫自动加入，攻击消耗饱腹，饿了就回来吃粮。吃怪攒成长，生菜卷还能让全帮成长加 1、饱腹回满。'],
    [
      '按住召回，松手扑击',
      '按住空格喂饱猫群，松手后自动扑向怪物最密集的地方。轻点一下也行，召回 0.65 秒后自动出击。爪印或王冠会标出落点。',
    ],
    ['养一只猫王，还是一支大军？', '走猫王路线，让同种、同体型的猫长大合体，重砸后还能追加余震。选流浪猫大军就保留每一只，拿到分队口哨，兵分两路扑向两拨怪。'],
  ],
  [
    ['肉丸路线 · 吸怪下锅', '泼汤拖慢追兵，靠近残血小怪把它们吸进锅。攒满滚出大肉丸，汤勺进化后，大肉丸炸开还会分出两颗小丸。'],
    ['每座城都有一道拿手菜', '在杭州扔飞旋培根卷，去回各切一遍。到了广州，夺命烧卖笼会放出追敌的烧卖仔。在成都，连坐串串香能把小怪挨的伤害传给首领。每城五选三，带上特色菜，才有机会抽到它的专属紫卡。'],
    ['留一整盒给首领', '拿到金卡「满盒暗黑齐爆」，装满餐盒再按 F 或右键，所有料理一起扔出，威力提高 35%。点餐盒里的单格只扔那一道。'],
  ],
];
const buildDialog = find('#build-dialog');
const cards = all('.build');
const soloButtons = ['uncle', 'rider', 'cat', 'dark'].map((id) => find('[data-movie="' + id + '"]', picker));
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
    '攻速提高 35%，持续 8 秒。',
    '猫群也跟着加快攻击。',
    '做成仰望星空臭蛋弹，散射六颗臭蛋。',
  ],
  [
    '豪华培根堡',
    ['lettuce', 'egg', 'bacon'],
    '回复 26 点体力，8 秒内减伤 40%。',
    '减伤期间，猫群攻击不消耗饱腹。',
    '做成暗黑黑洞培根堡，把怪吸过来再炸开。',
  ],
  [
    '爆浆煎蛋',
    ['egg', 'egg'],
    '震伤并击退身边的敌人。',
    '猫群一起震地，每只猫都能震伤周围的怪。',
    '做成核爆焦炭太阳蛋，扔出去连爆三次。',
  ],
  [
    '脆爽生菜卷',
    ['lettuce', 'lettuce'],
    '吃一卷，回复 20 点体力。',
    '自己回血，全帮补满饱腹，成长加 1。',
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
    img.src = mediaUrl('assets/art/' + material + '_mob.webp');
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
      chef.textContent = ['大叔/骑手', '肥橘猫', '包子脸'][i];
      row.append(chef, outcome);
      return row;
    }),
  );
}
all('[data-dish]').forEach((button) =>
  button.addEventListener('click', () => selectDish(Number(button.dataset.dish))),
);
selectDish(0);

// Percentages are additive, matching GameData.GLUTTON_MEALS in the game.
const meals = {
  egg: { speed: 12, hp: 10, dmg: 0, tip: '鸡蛋飞得快，刚出嘴就要变向。' },
  lettuce: { speed: 3, hp: 40, dmg: 0, tip: '生菜落地范围最大，记得跑出红圈。' },
  bacon: { speed: 0, hp: 18, dmg: 15, tip: '培根砸得最疼，留一次冲刺躲开。' },
};
const capacity = 5;
const stomach = [];
const feedOptions = find('.feed-options');
const fireMeal = find('.fire-meal');
const resetMeals = find('.reset-meals');
const attributes = { speed: '移速', hp: '生命', dmg: '碰撞伤害' };

function mealImage(kind) {
  const img = document.createElement('img');
  img.alt = materialNames[kind];
  img.width = img.height = 72;
  img.src = mediaUrl('assets/art/' + kind + '_mob.webp');
  return img;
}
function showMeals() {
  const full = stomach.length === capacity;
  const next = stomach[0];
  all('button', feedOptions).forEach((button) => (button.disabled = full));
  resetMeals.disabled = fireMeal.disabled = !next;
  fireMeal.textContent = next ? '吐出' + materialNames[next] : '吐出一只';
  find('.belly-slots').replaceChildren(
    ...Array.from({ length: capacity }, (_, i) => {
      const slot = document.createElement('span');
      if (stomach[i]) slot.append(mealImage(stomach[i]));
      return slot;
    }),
  );
  find('.gains').replaceChildren(
    ...Object.entries(attributes).map(([key, label]) => {
      const entry = document.createElement('span');
      const total = stomach.reduce((sum, kind) => sum + meals[kind][key], 0);
      entry.textContent = label + ' +' + total + '%';
      return entry;
    }),
  );
  const hint = next ? meals[next].tip : '先喂一只，看看它的属性怎么变。';
  find('.next-shot').textContent = (full ? '吃饱了！' : stomach.length + ' / ' + capacity + '　') + hint;
}
for (const [kind, stats] of Object.entries(meals)) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.feed = kind;
  const title = document.createElement('b');
  title.textContent = '喂' + materialNames[kind];
  const img = mealImage(kind);
  img.alt = '';
  button.append(img, title);
  for (const [key, label] of Object.entries(attributes)) {
    if (!stats[key]) continue;
    const line = document.createElement('span');
    line.textContent = label + ' +' + stats[key] + '%';
    button.append(line);
  }
  button.addEventListener('click', () => {
    if (stomach.length >= capacity) return;
    stomach.push(kind);
    showMeals();
    if (stomach.length === capacity) fireMeal.focus({ preventScroll: true });
  });
  feedOptions.append(button);
}
fireMeal.addEventListener('click', () => {
  stomach.shift();
  showMeals();
  if (!stomach.length) feedOptions.firstElementChild.focus({ preventScroll: true });
});
resetMeals.addEventListener('click', () => {
  stomach.length = 0;
  showMeals();
  feedOptions.firstElementChild.focus({ preventScroll: true });
});
showMeals();

const monsterNames = {
  egg: '刹不住的滚蛋', lettuce: '接盘生菜', bacon: '松紧带培根', tomato: '爆浆番茄', toast: '吐司双胞胎',
  mushroom: '蹦床菇', burger_tower: '翻面汉堡塔', glutton_chick: '暴食黑粉小鸡',
  har: '虾饺', mai: '烧卖', claw: '凤爪', roll: '肠粉', lava: '流沙包', tart: '蛋挞',
  chili: '朝天椒', tofu: '嫩豆腐', pepper: '藤椒串', tallow: '牛油块', garlic: '蒜苗', belly: '五花肉',
};

// The order here is also the reading order for the previous/next controls.
const streetMoves = [
  {
    key: 'ride', name: '培根骑蛋', cast: ['bacon', 'egg'],
    attack: '培根往鸡蛋背上一跳，追得快了近一半。你刚甩开它，回头又撞个满怀。',
    counter: '瞄准底下那颗蛋。坐骑一碎，培根就会摔晕，正好回头反打。',
  },
  {
    key: 'toss', name: '生菜抛蛋', cast: ['lettuce', 'egg'],
    attack: '生菜举起鸡蛋，红圈跟着你移动。蛋一脱手，落点就固定了。',
    counter: '举蛋时打晕生菜，或者等红圈停住再横移。蛋已经飞出去，打倒生菜也拦不住它。',
  },
  {
    key: 'rope', name: '双蛋跳皮筋', cast: ['egg', 'egg'],
    attack: '两颗蛋向两侧拉开，把中间的蛋清绷成一条皮筋，迎面扫过来。',
    counter: '对准两颗蛋的中间冲刺，剪断蛋清。两颗蛋会向两侧弹开，顺路撞晕追兵。',
  },
  {
    key: 'sling', name: '培根弹弓', cast: ['bacon', 'lettuce'],
    attack: '培根把自己拉成弹弓，兜住一颗生菜，沿红色直道发射。',
    counter: '从红道侧面走出去。来得及绕到培根背后，还能踩金圈，把生菜反向射出去。',
  },
  {
    key: 'swap', name: '骑蛋转弹弓', cast: ['bacon', 'egg', 'lettuce'],
    attack: '骑蛋的培根追到生菜身边，会跳下坐骑，抓起生菜架弹弓。鸡蛋也会继续追你。',
    counter: '别跟着鸡蛋跑。盯住停下来的培根，横移让开它新画出的红道。',
  },
  {
    key: 'relay', name: '滚蛋接抛', cast: ['egg', 'lettuce'],
    attack: '冲锋的鸡蛋被空手的生菜接住，直线冲撞当场变成瞄准你的抛投。',
    counter: '躲开第一条红道后，留意脚下新出现的红圈。等生菜出手，再移出落点。',
  },
  {
    key: 'rebound', name: '培根弹蛋', cast: ['egg', 'bacon'],
    attack: '滚蛋撞上正在横扫或拉弹弓的培根，会原路弹回去。红道变金，鸡蛋只撞怪。',
    counter: '让培根挡在你和滚蛋之间，再从侧面撤出横扫范围。把回弹路线留给追兵。',
  },
  {
    key: 'counter', name: '反向弹弓', cast: ['bacon', 'lettuce'],
    attack: '培根拉弓时，背后会亮起一个金圈。踩进去，发射方向就会反转。',
    counter: '先把追兵引到培根背后，再趁蓄力踩圈。生菜就会沿金色弹道撞倒它们。',
  },
  {
    key: 'tomato', name: '番茄打滑', cast: ['tomato', 'lettuce'],
    attack: '爆浆番茄倒下时留下一摊持续 6 秒的酱汁。踩进去的食材会打滑，撞上同伴。',
    counter: '带上豪华培根堡，留一格餐盒。让两种不同的食材相撞，第三种在碰撞点 1.9 米内，就能凑成汉堡。',
  },
  {
    key: 'spring', name: '蹦床菇弹射', cast: ['mushroom', 'egg'],
    attack: '鸡蛋、生菜或培根踩上蹦床菇，会顺着原来的方向弹出去。金色落点只砸怪。',
    counter: '把蹦床菇留在追兵前面，让后排飞起来砸前排。厨师自己踩上去不会被弹走。',
  },
  {
    key: 'press', name: '吐司夹菜', cast: ['toast', 'lettuce', 'egg'],
    attack: '吐司双胞胎在你脚下印出黄油方框。合拢时，框里的食材怪能被夹成你带的菜。',
    counter: '带上滑蛋三明治菜谱，餐盒留一格。引生菜和鸡蛋进框，听到“叮”就从短边闪出去。',
  },
  {
    key: 'decoy', name: '吐司替身', cast: ['toast', 'bacon'],
    attack: '没来得及躲开？被吐司夹伤后，两片面包会暂时裹在你身上。',
    counter: '两秒内冲刺脱壳，替身能留四秒。用它骗走一次培根横扫、鸡蛋冲锋或生菜拍击。',
  },
  {
    key: 'sweep', name: '培根横扫', cast: ['bacon'],
    attack: '没搭档的培根也能横扫。它会先撑开身体，再沿着整条红道冲过来。',
    counter: '顺着两侧的箭头横移。让培根扑空，它会摔晕 0.85 秒，正好回身反打。',
  },
  {
    key: 'cap', name: '菇帽弹撞', cast: ['mushroom'],
    attack: '靠太近，蹦床菇会压低菇帽，蓄力 0.7 秒后猛地弹起，震伤圈内的厨师。',
    counter: '菇帽压扁就离开红圈。让追兵踩上去触发弹射，也能打断这次弹撞。',
  },
  {
    key: 'wheel', name: '汉堡滚轮', cast: ['burger_tower'],
    attack: '离翻面汉堡塔较远时，它会侧着身子滚过来，连挡路的小怪也一起碾倒。',
    counter: '横移躲开，等它滚完眩晕。也可以在这一招里打掉它 10% 的最大生命，提前打断。',
  },
  {
    key: 'tower', name: '汉堡塔反拍', cast: ['burger_tower'],
    attack: '汉堡塔近身连拍两次。第一拍落地后，旁边会短暂亮起一个金圈。',
    counter: '踩金圈让第二拍砸回去，打掉塔 22% 的最大生命。带上豪华培根堡菜谱，餐盒有空且借怪做菜冷却结束，还能拿到成品。',
  },
  {
    key: 'spit', name: '小鸡吐怪炮', cast: ['glutton_chick', 'lettuce'],
    attack: '巨蛋里孵出的小鸡会把吞下的怪吐向你前方。鸡蛋飞得快，生菜范围大，培根砸得重。',
    counter: '蓄力时打晕小鸡，或等怪飞出再变向。吐出的怪可以在半空击落，落地后会继续追你。',
  },
];

// Pair IDs stay tied to the source footage, even when we put a featured move first.
function pairMoves(pairs, featured, preview) {
  const moves = pairs.map(([a, b, name, attack, counter], i) => ({
    key: 'pair-' + String(i + 1).padStart(2, '0'), cast: [a, b], name, attack, counter,
  }));
  const [first] = moves.splice(featured - 1, 1);
  moves.unshift({ ...first, ...preview });
  return moves;
}
const comboCities = [
  { key: 'street', city: '第一关 · 杭州', name: '汉堡街', moves: streetMoves },
  { key: 'tea', city: '第二关 · 广州', name: '广府茶楼', moves: pairMoves(teaPairs, 6) },
  {
    key: 'bashu', city: '第三关 · 成都', name: '巴蜀夜市',
    // The night-market guide keeps the exact timings. Lead here with what the player sees.
    moves: pairMoves(bashuPairs, 3, {
      attack: '牛油抄近路堵你，朝天椒从背后一喷。牛油越跑越快，沿路的油印也跟着烧了起来。',
      counter: '看见橙线就打断它们。来不及了？趁火还没追上，横穿油路，别顺着跑。',
    }),
  },
];
const comboSection = find('#combos');
const groupBar = find('.combo-groups');
const moveBar = find('.combo-select');
const comboPager = find('.combo-pager');
let comboCity, currentMove;
let comboVisible = false;
let comboPaused = reducedMotion.matches || navigator.connection?.saveData;

function comboArt(city, move) {
  const cast = document.createElement('span');
  cast.className = 'cast';
  cast.setAttribute('aria-hidden', 'true');
  const folder = city.key === 'street' ? 'assets/art/monsters/' : 'assets/' + city.key + '/art/';
  for (const kind of move.cast) {
    const img = document.createElement('img');
    img.width = img.height = 80;
    img.loading = 'lazy';
    img.src = mediaUrl(folder + kind + '.webp');
    img.alt = '';
    cast.append(img);
  }
  return cast;
}

function comboMedia(video) {
  const dir = comboCity.key === 'street' ? 'assets/video/' :
    'assets/' + comboCity.key + (video ? '/clips/' : '/covers/');
  const ext = video ? '.mp4' : comboCity.key === 'street' ? '.jpg' : '.webp';
  return mediaUrl(dir + currentMove.key + ext);
}

function comboHash() {
  return '#combos/' + comboCity.key + '/' + currentMove.key;
}

function revealComboPlayer() {
  const bar = find('.topbar').offsetHeight;
  const player = comboPlayer.getBoundingClientRect();
  const groupTop = groupBar.getBoundingClientRect().top;
  // Keep the city switcher in reach unless the viewport only fits the film.
  const fits = player.bottom - groupTop + bar + 20 <= innerHeight;
  if ((fits ? groupTop : player.top) >= bar && player.bottom <= innerHeight) return;
  (fits ? groupBar : comboPlayer).scrollIntoView({ block: 'start', behavior: 'instant' });
}

function renderMoves(city) {
  comboSection.dataset.city = city.key;
  all('button', groupBar).forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.city === city.key));
  });
  moveBar.setAttribute('aria-label', city.name + '，选择招式');
  moveBar.replaceChildren(...city.moves.map((move) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.combo = move.key;
    button.title = move.cast.map((kind) => monsterNames[kind]).join(' × ');
    button.setAttribute('aria-controls', 'combo-player combo-note');
    const label = document.createElement('span');
    label.textContent = move.name;
    button.append(comboArt(city, move), label);
    button.addEventListener('click', () => {
      selectMove(city, move, true);
      revealComboPlayer();
    });
    return button;
  }));
  updateMusicTrack();
}

function selectMove(city, move, userAction = false) {
  if (city !== comboCity) renderMoves(city);
  const changed = city !== comboCity || move !== currentMove;
  comboCity = city;
  currentMove = city.selected = move;
  all('button', moveBar).forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.combo === move.key));
  });
  find('#combo-name').textContent = move.name;
  find('#combo-index').textContent = String(city.moves.indexOf(move) + 1).padStart(2, '0') + ' / ' + city.moves.length;
  find('#combo-note p:first-child span').textContent = move.attack;
  find('#combo-note p:last-child span').textContent = move.counter;
  comboPlayer.setAttribute('aria-label', city.name + ' · ' + move.name + '实机片段');
  if (changed) {
    comboPlayer.poster = comboMedia(false);
    if (comboPlayer.hasAttribute('src')) {
      comboPlayer.removeAttribute('src');
      comboPlayer.load();
    }
  }
  if (userAction) {
    comboPaused = false;
    if (!changed && comboPlayer.readyState) comboPlayer.currentTime = 0;
    if (location.protocol !== 'file:') history.replaceState(history.state, '', comboHash());
  }
  syncCombo();
}

find('#combo-count').textContent = '三城 ' + comboCities.reduce((n, city) => n + city.moves.length, 0) + ' 段实机';
for (const city of comboCities) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.city = city.key;
  button.setAttribute('aria-label', city.city + ' ' + city.name + '，' + city.moves.length + ' 段实机');
  button.setAttribute('aria-controls', 'combo-moves combo-player');
  const label = document.createElement('span');
  const place = document.createElement('small');
  place.textContent = city.city;
  label.append(place, city.name);
  const count = document.createElement('b');
  count.textContent = city.moves.length + ' 段';
  button.append(comboArt(city, city.moves[0]), label, count);
  button.addEventListener('click', () => {
    selectMove(city, city.selected || city.moves[0], true);
    revealComboPlayer();
  });
  groupBar.append(button);
}
all('button', comboPager).forEach((button) => {
  button.addEventListener('click', () => {
    const moves = comboCity.moves;
    const next = moves.indexOf(currentMove) + Number(button.dataset.turn);
    selectMove(comboCity, moves[(next + moves.length) % moves.length], true);
    if (comboPlayer.getBoundingClientRect().top < find('.topbar').offsetHeight) revealComboPlayer();
  });
});

function followComboLink() {
  const [root, cityKey, moveKey] = location.hash.split('/');
  const direct = root === '#combos' && cityKey;
  const stop = comboCities.find((c) => '#' + c.key === root);
  if (!direct && !stop && comboCity) return;
  const city = stop || comboCities.find((c) => c.key === (direct ? cityKey : route.dataset.city)) || comboCities[2];
  const move = direct ? city.moves.find((m) => m.key === moveKey) : city.selected;
  selectMove(city, move || city.moves[0]);
  if (direct) comboSection.scrollIntoView({ block: 'start', behavior: 'instant' });
}
followComboLink();
window.addEventListener('hashchange', followComboLink);
function syncCombo() {
  if (!comboVisible || document.hidden || find('dialog[open]')) {
    comboPlayer.pause();
    return;
  }
  if (!comboPlayer.hasAttribute('src')) comboPlayer.src = comboMedia(true);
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
  comboPaused = reducedMotion.matches || navigator.connection?.saveData;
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
  if (!teaser.hasAttribute('src')) teaser.src = mediaUrl('assets/video/teaser.mp4');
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
const share = find('#share-dialog');
const copy = find('#copy');
const localFile = location.protocol === 'file:';
const lan = /^(?:localhost$|127\.|10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(location.hostname);
function shareUrl() {
  const url = new URL(location.href);
  url.search = '';
  const active = find('nav a[aria-current]')?.hash;
  const keepDetail = (active === '#bashu-guide' && url.hash.startsWith('#bashu-')) ||
    (active === '#footage' && ['#rivals', '#restaurant'].includes(url.hash));
  if (active === '#cities') url.hash = route.dataset.city;
  else if (active === '#combos') url.hash = comboHash();
  else if (!keepDetail) url.hash = active === '#home' ? '' : active;
  return url.href;
}
if (localFile) {
  const posterLink = find('#share-dialog a');
  posterLink.removeAttribute('download');
  posterLink.target = '_blank';
  posterLink.rel = 'noopener';
  posterLink.innerHTML = '<svg class="icon"><use href="#i-arrow"/></svg>打开海报';
}
find('.share').addEventListener('click', () => {
  share.dataset.url = shareUrl();
  find('span', copy).textContent = localFile ? '复制介绍' : '复制链接';
  find('.share-hint').textContent = localFile
    ? '打开海报后，可长按或右键保存原图。'
    : lan
      ? '这是本地预览地址，建议保存海报分享给其他网络的朋友。'
      : '把游戏分享给朋友，一起挑流派。';
  share.showModal();
});
copy.addEventListener('click', async () => {
  const text = localFile ? '《开锅！食材大暴走》\n' + find('meta[name=description]').content : share.dataset.url;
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

// Direct links let a presenter start the selected reel in one tap.
if (location.hash === '#complete') find('.reel-play').click();
if (location.hash === '#journey') find('.hero-actions [data-movie="journey"]').click();
