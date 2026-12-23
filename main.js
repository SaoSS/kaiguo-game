'use strict';

const mediaUrl = (path) => path + '?v=1223r1';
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
  const night = links[currentSection]?.hash === '#bashu';
  const boss = night && find('.night-desk').dataset.page === 'frog';
  const src = night ? (boss ? 'assets/bashu/changing-faces.m4a' : 'assets/bashu/street.m4a') : 'assets/wok-hop.m4a';
  if (music.getAttribute('src') === src) return;
  music.src = src;
  const name = night ? (boss ? '《变脸登场》' : '《开市锣》') : '游戏音乐';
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

updateNav();

const nightMovies = {
  bashu: ['第二关 · 巴蜀夜市', '从选关备菜到烧着的牛油，躲过麻辣重拳和爆炒十八刀，再看蛙三爷的金脸连招和引舌撞锣。', 'highlights'],
  prep: ['选关与备菜', '按 2 进巴蜀夜市。选好厨师，再从六道菜里带三道。两个街区分别记住你的菜单。', 'prep'],
  battle: ['夜市开锅', '八级夜市实战演示。用高压爆炸锅炸开缺口，别让油路堵住退路。', 'battle'],
  draft: ['升级三选一', '点选升级卡，确认后继续战斗。按 C 可以看当前卡牌和累计加成。', 'draft'],
};
const movies = {
  ...nightMovies,
  complete: ['四大厨大成集锦 · 44 秒', '翘胡大叔四厨具齐发，骑手换上跑车和坦克，肥橘猫召集猫群，包子脸引爆整盒暗黑料理。成型配装与怪群按演示布置。'],
  rivals: ['宿敌追击 · 滚蛋追到了夜市', '汉堡街被滚蛋击杀，下一局它在巴蜀夜市偷袭。正式战斗满 60 秒才会出现粉色预警圈，片中略去等待时间。'],
  bowl: ['霸王大公鸡 · 蛋壳反击', '闪开铁山靠，站进金圈，让后仰三分投进它自己的蛋壳。破绽持续 2.2 秒，趁机反打！'],
  restaurant: ['开锅后厨 · 收摊后的生意', '用积分觉醒招牌菜、选道具卡、学厨艺。营业款用来升级备菜台和装扮摊位。两关共用 22 枚徽章。'],
  spit: [
    '暴食黑粉小鸡 · 吐怪炮慢放',
    '盯住地上的红圈。小鸡蓄力时会预判你的走位，怪一飞出来，落点就锁定了。在备菜时按 F2，可以练习拆招。',
  ],
  frenzy: [
    '四大厨轮番清场 · 大成集锦',
    '四大厨轮番清场，蛙三爷变脸。上一局被滚蛋击杀，下一局在夜市找它报仇！实机分段剪辑，使用成型配装和为演示布置的怪群。',
  ],
  uncle: [
    '暴走翘胡大叔 · 旋风刀卷进火海',
    '贪吃连环锅把食材聚到一起，双刃旋风刀横切过去。再踩着风火滑轮鞋，一头扎进下一群怪。',
  ],
  rider: [
    '疯狂外卖小哥 · 跑车与坦克',
    '先看跑车掉头，风刃和尾焰扫过追兵。再换重装路线，开着外卖小坦克从正面冲进去！',
  ],
  cat: ['暴躁肥橘猫 · 猫王重砸', '罐头一落地，猫王一屁股砸进怪堆。换条进化路线，整支猫大军一起扑上去！'],
  dark: [
    '魔性包子脸 · 整盒齐爆',
    '太阳蛋接连炸开，培根堡把追兵吸进黑洞。拿到「满盒暗黑齐爆」，装满餐盒就能一次扔出所有料理！',
  ],
  gameplay: ['骑手迎战霸王大公鸡', '外卖小哥开跑车穿过篮球雨，避开旋转暴扣，再把后仰三分引进蛋壳。'],
  cats: [
    '猫王重砸与猫群冲锋',
    '看小猫合体，再看两条进化路线。巨无霸猫王跃起重砸，流浪猫大军列队冲锋。',
  ],
  sandwich: ['借怪做菜', '先引吐司夹出滑蛋三明治，再用爆浆番茄和汉堡塔反拍做出豪华培根堡。菜谱要带对，餐盒里也得留一格。'],
  combos: ['培根横扫与食材组合技', '先看培根的横扫，再看它遇上搭档会出什么招。取自练习场，部分动作慢放。'],
};
const picker = find('.reel-picker');
const chapters = all('button', picker);
const clipSteps = find('.clip-steps');
function openFilm(title, description, path, cover, chapter = '') {
  picker.hidden = !chapter || !chapters.some((item) => item.dataset.movie === chapter);
  chapters.forEach((item) => item.setAttribute('aria-pressed', String(item.dataset.movie === chapter)));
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
      '极速路线 · 烈焰外卖兰博基尼',
      '靠速度车、尾翼和涡轮把永久移速提到 15 米/秒。临时加速不算。进化后开氮气，甩出追踪风刃，沿路铺火。',
    ],
    [
      '重装路线 · 暴走外卖小坦克',
      '选防御车和保险杠，把吨位堆到 1.45。进化后边开边轰，车头碾开怪群，按空格冲撞齐射。',
    ],
  ],
  [
    ['吃怪长大，饿了回家', '小猫自动加入，攻击消耗饱腹，饿了就回来吃粮。吃怪攒成长，生菜卷还能让全帮成长加 1、饱腹回满。'],
    [
      '按住召回，松手投罐',
      '按住空格召回猫群。成长已满、品种和体型相同的猫凑齐就能合体，全帮狂暴 4 秒。松手扔罐，集火落点附近的敌人。',
    ],
    ['专养两种，还是多多益善？', '只解锁并上阵两种猫，合体猫伤害提高 80%。解锁至少三种并拿到「百猫齐鸣」，每个品种都给全帮增伤 30%。'],
  ],
  [
    ['肉丸路线 · 吸怪下锅', '泼汤拖慢追兵，靠近残血小怪把它们吸进锅。攒满滚出大肉丸，汤勺进化后，大肉丸炸开还会分出两颗小丸。'],
    ['爆破路线 · 拿菜当炸弹', '把追兵引到首领身边，扔黑洞培根堡聚怪，再接一颗连爆三次的太阳蛋。拿到小苏打或毒汤后，每次用菜都能强化泼汤 6 秒。'],
    ['留一整盒给首领', '拿到金卡「满盒暗黑齐爆」，装满餐盒再按 F 或右键，所有料理一起扔出，威力提高 35%。点餐盒里的单格只扔那一道。'],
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
    '攻速提高 35%，持续 8 秒。',
    '猫群也跟着加快攻击。',
    '做成仰望星空臭蛋弹，散射六颗臭蛋。',
  ],
  [
    '豪华培根堡',
    ['lettuce', 'egg', 'bacon'],
    '回复 40 点体力，8 秒内减伤 40%。',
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
    '吃一卷，回复 25 点体力。',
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
};

// The order here is also the reading order for the previous/next controls.
const comboGroups = [
  {
    title: '食材搭档',
    moves: [
      {
        key: 'ride', name: '培根骑蛋', cast: ['bacon', 'egg'],
        attack: '培根跳上鸡蛋，追击速度提高 48%。这时被培根撞上就会掉血。',
        counter: '瞄准脚下的蛋。打碎坐骑，培根会摔下来，晕上 0.9 秒。',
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
    ],
  },
  {
    title: '接力变招',
    moves: [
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
    ],
  },
  {
    title: '借怪反击',
    moves: [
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
    ],
  },
  {
    title: '强敌拆招',
    moves: [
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
    ],
  },
];
const comboList = comboGroups.flatMap((group) => group.moves);
const groupBar = find('.combo-groups');
const moveBar = find('.combo-select');
const comboPager = find('.combo-pager');
let currentMove = comboList[0];

function selectMove(move) {
  currentMove = move;
  const group = comboGroups.find((item) => item.moves.includes(move));
  moveBar.classList.toggle('five', group.moves.length === 5);
  all('button', groupBar).forEach((button, i) =>
    button.setAttribute('aria-pressed', String(comboGroups[i] === group)),
  );
  all('button', moveBar).forEach((button, i) => {
    button.hidden = !group.moves.includes(comboList[i]);
    button.setAttribute('aria-pressed', String(comboList[i] === move));
  });
  find('#combo-note p:first-child span').textContent = move.attack;
  find('#combo-note p:last-child span').textContent = move.counter;
  find('strong', comboPager).textContent = move.name;
  find('span', comboPager).textContent = String(comboList.indexOf(move) + 1).padStart(2, '0') + ' / ' + comboList.length;
  comboPlayer.setAttribute('aria-label', move.name + '实机片段');
  comboPlayer.poster = mediaUrl('assets/video/' + move.key + '.jpg');
}

function playMove(move) {
  selectMove(move);
  comboPaused = false;
  comboPlayer.src = mediaUrl('assets/video/' + move.key + '.mp4');
  comboPlayer.play().catch(() => {});
}

for (const group of comboGroups) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = group.title;
  button.addEventListener('click', () => playMove(group.moves[0]));
  groupBar.append(button);
}
for (const move of comboList) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.combo = move.key;
  button.title = move.cast.map((kind) => monsterNames[kind]).join(' + ');
  button.setAttribute('aria-label', move.name);
  const cast = document.createElement('span');
  cast.className = 'cast';
  for (const kind of move.cast) {
    const img = document.createElement('img');
    img.src = mediaUrl('assets/art/monsters/' + kind + '.webp');
    img.alt = monsterNames[kind];
    img.width = img.height = 80;
    img.loading = 'lazy';
    cast.append(img);
  }
  const label = document.createElement('span');
  label.textContent = move.name;
  button.append(cast, label);
  button.insertAdjacentHTML('beforeend', '<svg class="icon" aria-hidden="true"><use href="#i-arrow" /></svg>');
  button.addEventListener('click', () => playMove(move));
  moveBar.append(button);
}
all('button', comboPager).forEach((button) => {
  button.addEventListener('click', () => {
    const next = comboList.indexOf(currentMove) + Number(button.dataset.turn);
    playMove(comboList[(next + comboList.length) % comboList.length]);
  });
});
selectMove(currentMove);

let comboVisible = false;
let comboPaused = reducedMotion.matches || navigator.connection?.saveData;
function syncCombo() {
  if (!comboVisible || document.hidden || find('dialog[open]')) {
    comboPlayer.pause();
    return;
  }
  if (!comboPlayer.hasAttribute('src')) comboPlayer.src = mediaUrl('assets/video/' + currentMove.key + '.mp4');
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
  if (find('nav a[aria-current]')?.hash === '#rivals') {
    url.hash = '#rivals';
  } else if (find('nav a[aria-current]')?.hash === '#bashu') {
    url.hash = url.hash.startsWith('#bashu') ? url.hash : '#bashu';
  } else url.hash = '';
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
  find('span', copy).textContent = localFile ? '复制介绍' : '复制链接';
  find('.share-hint').textContent = localFile
    ? '打开海报后，可长按或右键保存原图。'
    : lan
      ? '这是本地预览地址，建议保存海报分享给其他网络的朋友。'
      : '把游戏分享给朋友，一起挑流派。';
  share.showModal();
});
copy.addEventListener('click', async () => {
  const text = localFile ? '《开锅！食材大暴走》\n' + find('meta[name=description]').content : shareUrl();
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
if (location.hash === '#complete') find('.hero-actions [data-movie="complete"]').click();
