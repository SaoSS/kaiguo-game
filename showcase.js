'use strict';

(() => {
  const taunts = [
    ["egg", "刹不住的滚蛋", "我碎的是壳，你碎的是心！", "蛋都不如", 1],
    ["lettuce", "接盘生菜", "我叫生菜，你是真菜！", "菜上加菜", 1],
    ["bacon", "松紧带培根", "站稳咯，下一站天花板！", "培根弹射器", 1],
    ["toast", "吐司双胞胎", "两片刚好，缺个你！", "夹心大厨", 1],
    ["tomato", "爆浆番茄", "地上是酱，躺下的是你！", "一跤成酱", 1],
    ["mushroom", "蹦床菇", "蹦得挺高，会落地吗？", "菇勇者升天", 1],
    ["glutton_chick", "暴食黑粉小鸡", "给你一星，塞牙了！", "一星差评", 1],
    ["burger_tower", "翻面汉堡塔", "这面糊了，换你上！", "翻面翻车", 1],
    ["rooster", "霸王大公鸡", "好帽子！正好拿来扣篮！", "全场最佳背景板", 1],
    ["chili", "朝天椒", "这才微辣，你就冒烟啦？", "微辣劝退", 2],
    ["tofu", "嫩豆腐", "到底谁碰不得呀？", "比豆腐还嫩", 2],
    ["pepper", "藤椒串", "嘴还硬吗？麻了吧！", "麻到没脾气", 2],
    ["tallow", "牛油块", "借过，给你脚底抹点油！", "油滑翻车王", 2],
    ["garlic", "蒜苗", "装什么蒜？这活儿我熟！", "蒜你狠", 2],
    ["belly", "五花肉", "我五层肉都跑得比你快！", "五花大绑", 2],
    ["mapo", "麻婆豆腐", "端菜的，怎么端走自己了？", "麻婆的下饭菜", 2],
    ["swordsman", "回锅肉·四川双刀客", "刀工不行，回锅再练！", "回锅重练", 2],
    ["frog", "蛙三爷", "锣一响，该你退场喽！", "一锣送客", 2],
  ];
  const moves = [
    ['spatula_bowling', '重铁保龄铲', '铁锅铲', '震荡铁拳套 + 爆炒加急令', '击退提高 40%。拍飞一只怪，撞伤身后的同伴并使其眩晕 0.6 秒。'],
    ['spatula_vortex', '翡翠旋风铲', '铁锅铲', '暴风吸油烟机 + 爆炒加急令', '绿旋涡持续 2 秒，把 2.6 米内的小怪卷到一起。'],
    ['cleaver_dragon', '屠龙七星刀', '中式菜刀', '破甲磨刀石 + 颠勺节拍器', '高速六连切，十字斩必暴击。破甲后 4 秒内目标多受 20% 伤害，首领也不例外。'],
    ['cleaver_windmill', '双刃旋风刀', '中式菜刀', '回旋风鼓 + 颠勺节拍器', '十字斩收招时留下冰蓝刀阵，持续切割 1.8 秒。'],
    ['pan_pressure', '高压爆炸锅', '铸铁平底锅', '高压气阀 + 铁皮外卖箱', '第一下砸晕，掀盖后再炸一次，造成砸锅伤害的 1.25 倍。'],
    ['pan_vortex', '贪吃连环锅', '铸铁平底锅', '强磁锅底 + 铁皮外卖箱', '吸怪砸晕，锅里有怪阵亡就吐球，再飞去落点连砸，最多三锅。'],
    ['torch_oilcannon', '滚油火焰炮', '炙烤喷火枪', '滚烫老油壶 + 双倍出餐铃', '每三发打出大油坑。烧死一只怪，火星最多飞向三只新目标，连传三跳。'],
    ['torch_plasma', '蓝焰离子枪', '炙烤喷火枪', '蓝焰聚焦镜 + 双倍出餐铃', '蓝焰穿透四个目标，命中的小怪减速 30%，持续 1.5 秒。'],
  ];
  let sequence = [];
  let index = 0;
  const through = find('.play-through');
  const play = (list, at) => {
    sequence = list;
    index = (at + list.length) % list.length;
    const [id, name, text, detail, stage] = list[index];
    const taunt = list === taunts;
    const src = 'assets/' + (taunt ? 'rivals/' : 'effects/') + id;
    const title = taunt ? name + ' · ' + detail : name + ' · ' + text;
    const description = taunt
      ? '“' + text + '”　首次被它击败，获得「' + detail + '」徽章。下局起对它的伤害 +3%。'
      : stage + '　搭配示例　' + text + ' ★4 + ' + detail;
    find('span', clipSteps).textContent = (index + 1) + ' / ' + list.length;
    openFilm(title, description, src, src + '.webp');
  };
  function card(list, at, src, title) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', '播放' + list[at][1] + (list === taunts ? '嘲讽' : '实机'));
    const image = new Image();
    image.alt = '';
    image.loading = 'lazy';
    image.src = mediaUrl(src + '.webp');
    const label = document.createElement('span');
    label.textContent = title;
    button.append(image, label);
    button.addEventListener('click', () => play(list, at));
    return button;
  }
  function district(number) {
    all('[data-district]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.district === number)));
    const chars = [];
    taunts.forEach(([id, name, , , stage], i) => {
      if (stage !== number) return;
      const folder = stage === 2 ? 'assets/bashu/art/' : id === 'rooster' ? 'assets/art/' : 'assets/art/monsters/';
      chars.push(card(taunts, i, folder + id, id === 'swordsman' ? '四川双刀客' : name));
    });
    find('.taunt-list').replaceChildren(...chars);
  }
  all('[data-district]').forEach(b => b.addEventListener('click', () => district(+b.dataset.district)));
  district(1);
  moves.forEach(([id, name], i) => find('.effect-list').append(card(moves, i, 'assets/effects/' + id + '.icon', name)));
  all('[data-clip-step]').forEach(b => b.addEventListener('click', () => play(sequence, index + Number(b.dataset.clipStep))));
  through.addEventListener('click', () => {
    const enabled = through.getAttribute('aria-pressed') !== 'true';
    through.setAttribute('aria-pressed', String(enabled));
    if (enabled && player.ended) play(sequence, index + 1);
  });
  player.addEventListener('ended', () => {
    if (movieDialog.open && !clipSteps.hidden && through.getAttribute('aria-pressed') === 'true' && index + 1 < sequence.length) play(sequence, index + 1);
  });
  movieDialog.addEventListener('close', () => through.setAttribute('aria-pressed', 'false'));
})();
