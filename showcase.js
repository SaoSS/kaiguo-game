'use strict';

(() => {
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
  let index = 0;
  const through = find('.play-through');
  const play = (at) => {
    index = (at + moves.length) % moves.length;
    const [id, name, weapon, parts, effect] = moves[index];
    const src = 'assets/effects/' + id;
    const title = name + ' · ' + weapon;
    const description = effect + '　搭配示例　' + weapon + ' ★4 + ' + parts;
    find('span', clipSteps).textContent = (index + 1) + ' / ' + moves.length;
    openFilm(title, description, src, src + '.webp');
  };
  function card(at, src, title) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', '播放' + moves[at][1] + '实机');
    const image = new Image();
    image.alt = '';
    image.loading = 'lazy';
    image.src = mediaUrl(src + '.webp');
    const label = document.createElement('span');
    label.textContent = title;
    button.append(image, label);
    button.addEventListener('click', () => play(at));
    return button;
  }
  moves.forEach(([id, name], i) => find('.effect-list').append(card(i, 'assets/effects/' + id + '.icon', name)));
  all('[data-clip-step]').forEach(b => b.addEventListener('click', () => play(index + Number(b.dataset.clipStep))));
  through.addEventListener('click', () => {
    const enabled = through.getAttribute('aria-pressed') !== 'true';
    through.setAttribute('aria-pressed', String(enabled));
    if (enabled && player.ended) play(index + 1);
  });
  player.addEventListener('ended', () => {
    if (movieDialog.open && !clipSteps.hidden && through.getAttribute('aria-pressed') === 'true' && index + 1 < moves.length) play(index + 1);
  });
  movieDialog.addEventListener('close', () => through.setAttribute('aria-pressed', 'false'));
})();
