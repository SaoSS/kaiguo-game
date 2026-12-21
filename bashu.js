'use strict';

// 每个预览只加载所选的一段。图鉴与主站共用播放、音乐和弹窗状态。
(() => {
  const art = (key) => 'assets/bashu/art/' + key + '.webp';
  const number = (i) => String(i).padStart(2, '0');
  const food = [
    ['chili', '朝天椒', '辣到喷火', '挨打越多，喷火越快。附近有牛油时，它还会绕到后面，朝牛油的跑向喷火。', '等火线变红再横移。看到牛油挡在喷口前，可以抢先把它击退。'],
    ['tofu', '嫩豆腐', '烫屁股', '受热就朝你跳。打碎大块豆腐，小块还会弹开追人。', '先离开落点，再看碎块在哪儿落地，别立刻折返。'],
    ['pepper', '藤椒串', '椒弹跳跃', '落地再跳一次，第二跳会重新瞄准。碎开后还会留下一圈麻椒。', '第一跳小步侧移，第二跳再冲刺，绕开绿色小圈。'],
    ['tallow', '牛油块', '牛油铺路', '牛油以每秒 4.8 米的基础速度斜插到你前方。着火后加速追击 2.4 秒，速度升至平时的 1.85 倍，最高每秒 9.4 米。', '牛油冲刺时转弯慢，快贴脸时突然横闪。每格地火烧 3.2 秒，熄灭后有 5 秒冷却。'],
    ['garlic', '蒜苗', '蒜苗连抽', '左抽一下，稍作停顿，再反手抽回来。', '先走出扇形范围。第一鞭收回时别抢攻，等第二鞭抽完。'],
    ['belly', '五花肉', '五花肉大坐', '起跳重坐，落地变成弹床。朝天椒、嫩豆腐和藤椒串都能借力弹向你。', '先躲肉垫，再看弹起的食材。等它飞出后换个方向走。'],
  ].map(([key, name, move, attack, counter]) => ({key, name, title: name + ' · ' + move, attack, counter, icons: [key]}));
  const ingredients = Object.fromEntries(food.map((f) => [f.key, f.name]));

  // 顺序与游戏中的 BashuDirector.PAIRS 一致。
  const pairs = [
    ['chili', 'chili', '双椒交叉火力', '两只朝天椒从左右两侧同时喷火，火线交叉。', '看清交点，等红线锁定就往外侧挪。'],
    ['chili', 'pepper', '麻辣风暴', '朝天椒把藤椒一口喷成七颗扇形椒弹。', '稍微拉开距离，弹道之间的空隙就会变大。'],
    ['chili', 'tallow', '火烧连营', '牛油抄近路，朝天椒瞄着它喷火。牛油着火后加速追人，脚下的油路每 0.2 秒烧一格。', '橙线出现时打断搭档，红线锁定后可把牛油顶开。来不及就横穿没点燃的油路，等火灭再折返。'],
    ['tofu', 'chili', '爆浆火豆腐', '嫩豆腐顶着朝天椒，朝你的前路跳砸，落地溅出滚烫的小豆腐。', '离开落点后继续走两步，避开四散的碎块。'],
    ['garlic', 'chili', '移动喷火枪', '蒜苗抄起朝天椒，一边前进一边左右扫火。', '等喷口转开，从侧面绕到蒜苗背后。'],
    ['belly', 'chili', '火龙卷', '五花肉裹住朝天椒，瞄着你的前路旋转冲锋。', '直线后退容易被追上。等红线定住再横闪，避开肉卷外沿的火舌。'],
    ['pepper', 'pepper', '连环椒雷', '六颗椒雷排成一线，顺着预警圈依次炸开。', '看见第一颗发红就横着走，别和爆炸比速度。'],
    ['tallow', 'pepper', '麻油陷阱', '藤椒落进牛油里，铺出一条让人发麻的油线。', '沿干净的地砖绕行，别在油线上停步。'],
    ['tofu', 'pepper', '抖抖豆腐', '豆腐抖出四颗椒弹，沿十字方向飞散。', '往两条弹道之间的斜角切入。'],
    ['garlic', 'pepper', '麻辣长鞭', '蒜苗拎着藤椒串，扫出一大片扇形区域。', '退到鞭梢之外，再从已经扫过的一侧绕回去。'],
    ['belly', 'pepper', '狼牙肉棒', '五花肉抡起藤椒串向前追扫。第一趟结束，它会掉头再瞄一次。', '横着躲过第一趟，盯住第二条预警线。等它变红再换方向。'],
    ['tofu', 'tofu', '豆腐长城', '嫩豆腐肩并肩推过来，撞上就会被一路往后挤。', '瞄准两端的空位，提前绕到墙后。'],
    ['tofu', 'tallow', '黄金煎豆腐', '牛油给嫩豆腐煎出一层金壳，能挡住第一击。', '用轻攻击破壳，接着躲开炸出来的豆腐块。'],
    ['garlic', 'tofu', '豆腐流星锤', '蒜苗抡着豆腐追近，停步后重新瞄准，把豆腐砸向你的前路。', '先绕开旋转的豆腐。等投掷线变红，向侧面闪开。'],
    ['belly', 'tofu', '肉夹豆腐', '五花肉夹着豆腐跳向你的前路，落地砸出八块碎豆腐。', '躲开第一砸，留出从碎块之间穿过的距离。'],
    ['garlic', 'tallow', '泼油神功', '蒜苗兜起牛油，往前泼出三道扇形油线。', '站到油路之间，优先打掉附近的朝天椒。'],
    ['belly', 'tallow', '油炸肉排', '五花肉先砸再侧拍，最后弹回原处重重落地。', '躲过第一拍后远离原来的落点，把冲刺留给最后一跳。'],
    ['belly', 'garlic', '蒜苗扎肉', '五花肉扎着蒜苗跳砸，落地后蒜苗朝一侧抽出。', '看清侧面的短红线，往相反方向离开。'],
  ].map(([a, b, name, attack, counter], i) => ({
    key: 'pair-' + number(i + 1), icons: [a, b], name, attack, counter,
    cast: ingredients[a] + ' × ' + ingredients[b],
  }));

  const elites = [
    ['mapo', '三怪合体', '9 级起，嫩豆腐、朝天椒、藤椒串合体，变成挥舞双拳的麻婆豆腐。', '看到金芯就近身输出。击破能打断收汁，还能拿到食材或成品。'],
    ['elite-01', '麻辣重拳', '左右重拳先后落地，第二拳会追着你换落点。', '每个圈变红时侧移一次，别踩到第一拳留下的红油。'],
    ['elite-02', '豆腐弹幕', '先直射，再散成扇形，最后两道弹线交叉收尾。', '横移躲第一发，在扇形里找空隙，最后避开交点。'],
    ['elite-03', '麻辣沸腾', '五个油点先后沸腾，冒出一串火柱。', '看亮圈出现的方向，往油点之间的空地走。'],
    ['elite-04', '大火收汁', '麻婆豆腐向内收火，金芯暴露 2.2 秒。收汁成功会向四周喷火。', '趁金芯发亮集中攻击，抢先击破就能反制。'],
    ['swordsman', '三怪合体', '11 级起，五花肉、蒜苗和朝天椒合成回锅肉，化身四川双刀客。', '别只看第一刀。回锅斩留下的金圈，是把刀光抢回来的机会。'],
    ['elite-05', '蒜苗双刀斩', '两把蒜刀斜切进场，最后交叉斩下。', '先绕开刀尖，再退出两道刀光的交点。'],
    ['elite-06', '烈火旋风斩', '刀客预判你的跑向，双刀带火，一路旋转冲到你前面。', '黄线还在动时继续跑，等红线锁定再往侧面闪。'],
    ['elite-07', '回锅斩', '刀客冲到你身后，停一下，再沿原路劈回来。', '闪过第一刀，转身踩进金圈。返程的金色刀光会替你清怪。'],
    ['elite-08', '爆炒十八刀', '五轮突进，每轮连斩三刀，最后三刀交叉收尾。', '刀客掉头时换方向。把冲刺留给最后三刀。'],
  ].map(([key, name, attack, counter], i) => {
    const kind = i < 5 ? 'mapo' : 'swordsman';
    const enemy = i < 5 ? '麻婆豆腐' : '四川双刀客';
    return {key, name, title: name === '三怪合体' ? enemy + '合体' : name, attack, counter, cast: enemy, icons: [kind]};
  });

  const frog = [
    ['gold', '金脸连招', 'gold', '吃过嫩豆腐、牛油和朝天椒，蛙三爷就能在半空连喷三块火豆腐。落地后，他朝你的退路泼油，张嘴喷火点燃整条油路。', '大圈是蛙三爷的落点，小圈是豆腐的落点。等圈变红，从空隙斜着跑出去，再横穿还没着火的油线。'],
    ['procession', '川戏开场', 'red', '鼓点一响，花轿入场。蛙三爷用折扇一遮，落扇就要换脸。', '红脸看火线，黑脸看落点，绿脸看舌头。留心他吞了什么，金脸时这些本事会一起用上。'],
    ['breath', '烈焰吐息', 'red', '红脸瞄着你的跑向喷火。吞过朝天椒，火线就会分成三道。', '黄线还会跟着你走。等它变红，再往侧面闪。'],
    ['sweep', '横扫千军', 'red', '绕着蛙三爷跑时，他会转头顺着你的跑向横扫火焰。', '留一次冲刺，迎着火线穿过去。'],
    ['skyfire', '火从天降', 'red', '蛙三爷跳向你的前路，朝地面喷火，落地时火弹向四周散开。', '先躲开落点，再从两条绿线标出的缺口穿过去。'],
    ['slam', '泰山压顶', 'black', '黑脸腾空，朝你即将跑到的位置重重坐下。', '等落点锁定再走出圈，烟尘散开时上前反击。'],
    ['leaps', '连环蛙跳', 'black', '拉远距离时，蛙三爷一口气追跳三次，每次都重新瞄准。', '红圈定住再变向。每次只躲一圈，第三次落地后再回头。'],
    ['tremor', '肚皮震荡', 'black', '蛙三爷用肚皮砸地，再追着你弹一下。第二次砸得更远、更宽。', '多退一步。等两次冲击都过去再靠近。'],
    ['tongue', '长舌抓取', 'green', '绿脸直线甩舌，能把你卷回身边。', '把身后的铜锣和蛙三爷对齐。红线定住时横向躲开。'],
    ['swallow', '吞食强化', 'green', '吞下嫩豆腐会喷射豆腐，牛油能铺路，朝天椒让火线分叉。藤椒能附麻，蒜苗让长舌横扫，五花肉能护身。', '看清舌头瞄准了谁。趁他还没吞下去就打掉食材，能拆掉金脸连招里对应的一招。'],
    ['volley', '豆腐喷射', 'green', '蛙三爷鼓起腮帮，朝你喷三轮豆腐，每轮三块。下一轮会重新瞄准。', '每轮红线锁定后再侧移，走进弹道间的空隙。留一次冲刺躲最后一轮。'],
    ['strike-gong', '引舌撞锣', 'green', '站在蛙三爷和锣之间。等到“对准了 · 快闪！”出现，再侧闪。', '舌头撞锣，他会损失 4% 最大体力。接下来 3 秒受到 1.5 倍伤害，趁机追击！'],
  ].map(([key, name, mask, attack, counter]) => ({
    key, name, attack, counter,
    title: key === 'gold' ? '蛙跳喷豆腐' : name,
    icons: key === 'gold' ? ['mask-gold', 'tofu', 'tallow', 'chili'] : [key === 'strike-gong' ? 'gong' : 'mask-' + mask],
    cast: key === 'procession' ? '花轿登场' : key === 'strike-gong' ? '破绽反击' :
      ({red: '红脸 · 喷火', black: '黑脸 · 重压', green: '绿脸 · 吞吐', gold: '金脸 · 连招'})[mask],
  }));

  const cards = [
    ['soles', '踏火布鞋', '普通', '敌方火焰伤害降低 20% / 40% / 60%。每升一级，移速再提高 3%。', '穿过火线时看脚下的鞋印。一级卡能把 14 点火伤降到 11.2 点。'],
    ['tea', '盖碗解麻茶', '普通', '发麻时间缩短 30% / 60% / 90%，每次用菜额外恢复 4 / 8 / 12 点体力。', '藤椒扎堆时拿它。发麻后吃一道菜，两种效果都能用上。'],
    ['pocket', '赶集背篓', '普通', '菜篮增加 2 / 4 / 6 格，菜单所需食材掉率提高 4 / 8 / 12 个百分点。', '一级就能把菜篮从 8 格扩到 10 格。按 C 查看容量。'],
    ['lid', '金壳锅盖', '精良', '每次出锅获得 16 / 32 / 48 点护盾，持续 10 秒。与料理盾共用 90 点上限。', '按 E 做菜，出锅就有盾。搭配盖碗解麻茶，做好得盾，吃掉回血。'],
    ['wick', '掐灭火头', '精良', '冲刺或喷气能熄灭身边地火，灭火时对周围造成 32 / 64 / 96 伤害。', '对着火头冲过去。一次冲刺可以灭多处火，只触发一次震击。'],
    ['cleaver', '拆招快刀', '精良', '对合招中的怪物、组合精英和蛙三爷增伤 16% / 32% / 48%。', '两只怪亮起黄线时集中打其中一只，争取在锁定前拆招。'],
    ['echo', '回锅一刀', '史诗', '每击有 15% / 30% 概率追加一刀，追斩造成原伤害的 70%。', '吃回锅肉后最高有 75% 概率追斩。追加的这一刀不会再触发追斩。'],
    ['fuse', '借火爆炒', '史诗', '击败着火的怪物，对 3 米内的敌人造成 45 / 90 伤害。', '等带火的怪走进怪群再收掉它。爆炸不会点燃地面。'],
    ['gong', '金锣开道', '传说', '每 12 秒敲一次锣，7 米内造成 100 伤害，震晕小怪 1.5 秒。', '抢回锅斩或引蛙三爷撞锣，还能多敲一次。打开视频声音，听锣响时看周围的小怪。'],
  ].map(([icon, name, rarity, attack, counter]) => ({
    key: 'card-' + icon, name, icons: [icon], attack, counter, rarity,
    cast: rarity + ' · ' + ({普通: 3, 精良: 3, 史诗: 2, 传说: 1})[rarity] + ' 级上限',
  }));

  const recipes = [
    ['tiger-pepper', '虎皮青椒', {chili: 2}, '攻速提高 38%，持续 8 秒。', '辣椒爆竹', '扔出 6 枚追踪爆椒。'],
    ['seared-tofu', '香煎豆腐', {tofu: 1, tallow: 1}, '获得 42 点护盾，持续 12 秒。', '焦壳豆腐', '获得 34 点护盾，并震退身边的敌人。'],
    ['numbing-tofu', '椒麻豆腐', {pepper: 1, tofu: 1}, '9 秒内攻击附带麻痹，对精英的控制时间更短。', '麻翻豆腐', '让范围内的敌人麻痹 2 秒。'],
    ['garlic-pork', '蒜苗炒肉', {garlic: 1, belly: 1}, '攻击范围扩大 36%，持续 10 秒。', '夺命蒜刀', '射出 8 道穿透飞刀。'],
    ['mapo-tofu', '麻婆豆腐', {tofu: 1, chili: 1, pepper: 1}, '6 秒内，每半秒对 4.8 米内的敌人造成 16 伤害。', '沸腾魔锅', '留下持续 5 秒的毒雾。'],
    ['twice-pork', '回锅肉', {belly: 1, garlic: 1, chili: 1}, '10 秒内每击有 45% 概率追加 70% 威力的一斩。', '回魂肉', '把怪聚在一起，再引发第二次爆炸。'],
  ].map(([key, name, req, effect, darkName, darkEffect]) => ({key, name, req, effect, darkName, darkEffect}));

  const pages = {
    food: {
      name: '六只食材，六种脾气', items: food,
      tip: '点一只看它怎么出招。火能在怪物间传递，最多同时有三只带火。',
    },
    pairs: {
      name: '18 种双人合招', items: pairs,
      tip: '2 级开始，8 级时 18 种合招全解锁。橙线时打断搭档，红线锁定后先躲再打。',
    },
    elites: {
      name: '两大精英，八招拆解', items: elites,
      tip: '9 级遇见麻婆豆腐，11 级迎战四川双刀客。13 级起轮换登场。',
    },
    frog: {
      name: '蛙三爷 · 川戏变脸', items: frog,
      tip: '15 级登场。体力低于 30% 时换上金脸。先前吞下哪些食材，蛙三爷就能把哪些本事用进自己的连招。',
    },
    cards: {
      name: '九张夜市升级卡', items: cards,
      tip: '点卡看 1 级效果，数值按等级排列。想稳一点，试试金壳锅盖配盖碗解麻茶。',
    },
    menu: {
      name: '六道川菜选三道', items: recipes,
      tip: '点菜看效果。先从菜单取下一道，再把想试的菜加进去。包子脸能用同样的食材做暗黑料理。',
    },
  };

  const guide = find('.night-guide');
  const tabs = all('.night-tabs a', guide);
  const desk = find('.night-desk', guide);
  const example = find('.night-example', guide);
  const viewer = find('#night-player', guide);
  const cover = find('.night-start', guide);
  const retry = find('.night-retry', guide);
  const slow = find('.night-slow', guide);
  const options = find('#night-options', guide);
  const menu = find('.night-menu', guide);
  const recipe = find('.night-recipe', guide);
  const pickDish = find('#night-pick', guide);
  const darkSwitch = find('#night-dark', guide);
  const recommended = [0, 1, 4];
  let order = [...recommended];
  let dark = false;
  let page;
  let current;
  const selected = {pairs: 2};
  const node = (tag, label, css) => {
    const el = document.createElement(tag);
    if (label) el.textContent = label;
    if (css) el.className = css;
    return el;
  };
  function portrait(key) {
    const img = node('img');
    img.alt = '';
    img.loading = 'lazy';
    img.src = art(key);
    return img;
  }
  const recipeName = (dish) => dark ? dish.darkName : dish.name;
  const recipeIcon = (dish) => (dark ? 'dark-' : 'dish-') + dish.key;
  const shoppingList = (req) => Object.entries(req)
    .map(([kind, qty]) => ingredients[kind] + (qty > 1 ? ' × ' + qty : '')).join('、');

  function showOrders() {
    const dish = current;
    const inOrder = order.includes(selected.menu);
    const full = order.length === 3;
    find('img', recipe).src = art(recipeIcon(dish));
    find('h4', recipe).textContent = recipeName(dish);
    find('.night-ingredients', recipe).textContent = shoppingList(dish.req);
    find('.night-flavour', recipe).textContent = dark ? dish.darkEffect : dish.effect;
    darkSwitch.textContent = dark ? '看普通料理' : '看暗黑料理';
    darkSwitch.setAttribute('aria-pressed', String(dark));
    pickDish.disabled = !inOrder && full;
    pickDish.textContent = inOrder ? '从菜单取下' : full ? '菜单已满' : '加入菜单';
    const needs = {};
    const slots = Array.from({length: 3}, (_, i) => {
      const picked = recipes[order[i]];
      if (!picked) return node('span', '待选', 'night-empty');
      const button = node('button');
      button.type = 'button';
      button.append(portrait(recipeIcon(picked)), recipeName(picked), node('span', '×'));
      button.setAttribute('aria-label', '取下' + recipeName(picked));
      button.addEventListener('click', () => {
        order.splice(i, 1);
        showOrders();
        pickDish.focus({preventScroll: true});
      });
      for (const [kind, n] of Object.entries(picked.req)) needs[kind] = (needs[kind] || 0) + n;
      return button;
    });
    find('#night-slots').replaceChildren(...slots);
    find('#night-shopping').textContent = order.length ? '每道做一份需要' + shoppingList(needs) + '。' : '先挑一道喜欢的菜加入菜单。';
    all('button', options).forEach((item, i) => {
      item.classList.toggle('on-menu', order.includes(i));
      item.setAttribute('aria-label', recipeName(recipes[i]) + (order.includes(i) ? '，已在菜单' : ''));
    });
  }
  darkSwitch.addEventListener('click', () => {
    dark = !dark;
    renderOptions();
    showOrders();
  });
  pickDish.addEventListener('click', () => {
    const i = selected.menu;
    if (order.includes(i)) order = order.filter((j) => j !== i);
    else if (order.length < 3) order.push(i);
    showOrders();
  });
  find('#night-reset').addEventListener('click', () => {
    order = [...recommended];
    showOrders();
  });

  function renderOptions() {
    options.replaceChildren();
    pages[page].items.forEach((item, i) => {
      if (page === 'elites' && i % 5 === 0) options.append(node('strong', item.cast));
      const pick = node('button');
      pick.type = 'button';
      pick.dataset.key = item.key;
      const icons = node('span', '', 'night-icons');
      for (const key of item.icons || [recipeIcon(item)]) icons.append(portrait(key));
      if (item.rarity) pick.dataset.rank = item.rarity;
      const label = node('span', page === 'menu' ? recipeName(item) : item.name);
      if (item.rarity) label.append(node('small', item.rarity));
      pick.append(icons, label);
      pick.setAttribute('aria-pressed', String(i === selected[page]));
      if (item.cast) pick.setAttribute('aria-label', item.cast + '，' + item.name);
      pick.addEventListener('click', () => pickItem(i));
      options.append(pick);
    });
  }

  function detail(label, content) {
    const row = node('p');
    row.append(node('b', label), node('span', content));
    return row;
  }
  function setSpeed() {
    const rate = slow.getAttribute('aria-pressed') === 'true' ? 0.5 : 1;
    viewer.defaultPlaybackRate = viewer.playbackRate = rate;
  }
  slow.addEventListener('click', () => {
    const slowMode = slow.getAttribute('aria-pressed') !== 'true';
    slow.setAttribute('aria-pressed', String(slowMode));
    slow.textContent = slowMode ? '恢复原速' : '半速回看';
    slow.setAttribute('aria-label', slow.textContent);
    loadClip();
  });
  function loadClip() {
    const clip = 'assets/bashu/clips/' + current.key + '.mp4?v=gold2';
    viewer.poster = find('img', cover).src;
    cover.hidden = retry.hidden = true;
    if (viewer.getAttribute('src') !== clip || viewer.error) viewer.src = clip;
    else viewer.currentTime = 0;
    setSpeed();
    viewer.play().catch((error) => {
      if (viewer.getAttribute('src') !== clip || error.name === 'AbortError') return;
      if (viewer.error) retry.hidden = false;
      // 浏览器拒绝自动播放时，仍可直接点原生播放键。
    });
  }
  function stopClip() {
    viewer.pause();
    viewer.removeAttribute('src');
    viewer.removeAttribute('poster');
    viewer.load();
    retry.hidden = true;
    cover.hidden = false;
  }
  function showItem(i, play) {
    const items = pages[page].items;
    selected[page] = (i + items.length) % items.length;
    current = items[selected[page]];
    all('button', options).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.key === current.key)));
    if (page === 'menu') {
      showOrders();
      return;
    }
    const title = current.title || current.name;
    find('#night-move').textContent = title;
    const info = [current.cast, number(selected[page] + 1) + ' / ' + number(items.length)].filter(Boolean);
    find('#night-index').textContent = info.join('　');
    find('#night-lesson').replaceChildren(
      detail(page === 'cards' ? '效果' : '出招', current.attack),
      detail(page === 'cards' ? '用法' : '拆招', current.counter),
    );
    viewer.setAttribute('aria-label', title + '实机演示');
    cover.setAttribute('aria-label', '播放' + title + '实机演示');
    find('img', cover).src = 'assets/bashu/covers/' + current.key + '.webp?v=gold2';
    if (play) loadClip();
    else stopClip();
  }

  function pickItem(i) {
    const target = page === 'menu' ? menu : example;
    const box = target.getBoundingClientRect();
    const bar = find('.topbar').offsetHeight;
    if (box.top < bar - 2 || box.top > innerHeight * 0.66) {
      target.scrollIntoView({block: 'start', behavior: 'instant'});
    }
    showItem(i, true);
    // 保留分类入口的浏览历史。连看多招后按后退仍能直接回到上一个栏目。
    if (location.protocol !== 'file:') history.replaceState(null, '', '#bashu-' + page + '/' + current.key);
  }
  function showPage(key, itemKey) {
    const data = pages[key];
    if (page !== key) {
      if (key === 'menu') stopClip();
      page = key;
      selected[page] ??= 0;
      desk.dataset.page = page;
      updateMusicTrack();
      const cooking = page === 'menu';
      example.hidden = cooking;
      menu.hidden = !cooking;
      for (const tab of tabs) {
        if (tab.hash === '#bashu-' + page) tab.setAttribute('aria-current', 'true');
        else tab.removeAttribute('aria-current');
      }
      find('#night-group').textContent = data.name;
      find('#night-tip').textContent = data.tip;
      find('.night-footnote', guide).textContent = cooking
        ? '这里可试配菜单。进游戏按 2 选巴蜀夜市，再在备菜页选好三道菜。'
        : '实机录自游戏内的图鉴练习场。按 2 进入巴蜀夜市，点「夜市图鉴」即可练习 45 秒，按 Esc 返回。';
      renderOptions();
    }
    if (page === 'frog') {
      find('.night-footnote', guide).textContent = '想练金脸连招？按 2 进入巴蜀夜市，在「夜市图鉴」点蛙三爷。让他吃完三样食材，第 29 秒后等他变脸。';
    }
    const index = itemKey ? data.items.findIndex((item) => item.key === itemKey) : -1;
    showItem(index >= 0 ? index : selected[page], false);
  }
  function followLink() {
    const [key, item] = location.hash.slice('#bashu-'.length).split('/');
    if (!location.hash.startsWith('#bashu-') || !Object.hasOwn(pages, key)) return;
    showPage(key, item);
    // 带具体招式的地址没有同名 HTML 锚点。
    if (item) guide.scrollIntoView({block: 'start', behavior: 'instant'});
  }
  for (const button of all('[data-offset]', guide)) {
    button.addEventListener('click', () => pickItem(selected[page] + Number(button.dataset.offset)));
  }
  function playFromButton() {
    loadClip();
    viewer.focus({preventScroll: true});
  }
  cover.addEventListener('click', playFromButton);
  retry.addEventListener('click', playFromButton);
  viewer.addEventListener('error', () => {
    if (viewer.hasAttribute('src') && viewer.error) retry.hidden = false;
  });
  viewer.addEventListener('volumechange', () => {
    if (!viewer.muted && !viewer.paused && document.body.classList.contains('sound-on')) setMusic(false);
  });
  viewer.addEventListener('play', () => {
    if (!viewer.muted && document.body.classList.contains('sound-on')) setMusic(false);
  });
  audioButton.addEventListener('click', () => {
    if (document.body.classList.contains('sound-on')) viewer.muted = true;
  });
  function pauseOffscreen() {
    if (document.hidden || find('dialog[open]')) viewer.pause();
  }
  document.addEventListener('visibilitychange', pauseOffscreen);
  const modals = new MutationObserver(pauseOffscreen);
  all('dialog').forEach((dialog) => modals.observe(dialog, {attributes: true, attributeFilter: ['open']}));
  const visible = new IntersectionObserver((entries) => {
    // 快速选招时，上一帧的离屏通知可能在播放器已滚回视野之后才到。
    if (entries[entries.length - 1].isIntersecting || document.fullscreenElement) return;
    const rect = viewer.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= innerHeight) viewer.pause();
  });
  visible.observe(viewer);
  window.addEventListener('hashchange', followLink);
  desk.hidden = find('.night-tabs', guide).hidden = false;
  followLink();
  if (!page) showPage('pairs');
})();
