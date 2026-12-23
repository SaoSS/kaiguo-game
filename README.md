# 开锅！食材大暴走

一边割草，一边把怪做成菜！体验四位大厨的不同打法，看看食材怪怎么联手出招。

[游戏官网](https://saoss.github.io/kaiguo-game/) · [四大流派](https://saoss.github.io/kaiguo-game/#builds) · [怪物联动](https://saoss.github.io/kaiguo-game/#combos) · [首领攻略](https://saoss.github.io/kaiguo-game/#boss) · [吐怪炮](https://saoss.github.io/kaiguo-game/#glutton) · [实机集锦](https://saoss.github.io/kaiguo-game/#footage)

[![《开锅！食材大暴走》宣传海报](assets/poster.jpg)](https://saoss.github.io/kaiguo-game/)

本仓库仅包含官网页面和宣传素材，由 GitHub Pages 从 `main` 分支根目录发布。可直接打开 `index.html` 预览。字体授权见 [OFL.txt](assets/fonts/OFL.txt)。

[44 秒大成集锦](assets/video/complete.mp4) · [32 秒战斗与宿敌混剪](assets/video/frenzy.mp4) · [宿敌追击](https://saoss.github.io/kaiguo-game/#rivals) · [后厨实机](assets/video/restaurant.mp4)

首页和实机集锦区共用播放器。宿敌示例从汉堡街败给滚蛋开始，到巴蜀夜市反杀同一宿敌结束，省略了等待时间。两关共 18 段战败回放，另有 8 段进化厨具演示。片段名称、台词、配方及连播由 `showcase.js` 维护，媒体位于 `assets/rivals/` 和 `assets/effects/`。战斗片段取自开发版，含指定配装、练习、布置怪群以及慢放。

喂食图鉴的加成与游戏中 `GameData.GLUTTON_MEALS` 一致。调整数值时同步更新 `main.js` 中的 `meals` 和 `capacity`。

「怪物联动」在 `main.js` 的 `comboGroups` 中按四组维护 17 段实机演示。每招通过 `key` 对应 `assets/video/` 下的同名 MP4 和 JPG，通过 `cast` 引用 `assets/art/monsters/` 下的怪物图。为方便观察拆招，部分片段做了慢放。

## [第二关 · 巴蜀夜市](https://saoss.github.io/kaiguo-game/#bashu)

先看 [30 秒实机集锦](assets/bashu/clips/highlights.mp4)，再点进夜市图鉴。单招演示录自游戏内的练习场，点「半速回看」可放慢动作。

- [六种食材](https://saoss.github.io/kaiguo-game/#bashu-food)与 [18 种双人合招](https://saoss.github.io/kaiguo-game/#bashu-pairs)讲解出招和躲法。
- [组合精英](https://saoss.github.io/kaiguo-game/#bashu-elites)展示麻婆豆腐、四川双刀客的合体和八个技能。
- [蛙三爷的金脸连招](https://saoss.github.io/kaiguo-game/#bashu-frog/gold)展示腾空连喷三块火豆腐、落地铺油、喷火点燃。另有花轿登场、九招拆解和[引舌撞锣](https://saoss.github.io/kaiguo-game/#bashu-frog/strike-gong)反击。
- [九张升级卡](https://saoss.github.io/kaiguo-game/#bashu-cards)附带一级实测，数值按等级排列。
- [夜市菜单](https://saoss.github.io/kaiguo-game/#bashu-menu)支持六选三、食材合计和普通与暗黑料理切换。试配结果仅在本页有效。

开启右上角的音乐后，夜市区播放《开市锣》，切到蛙三爷图鉴时播放《变脸登场》。两首曲子与第二关同步。

图鉴内容和交互由 `bashu.js` 维护，双人合招的数据与玩法对比页共用 `assets/bashu/pairs.js`。单招的 `key` 对应 `assets/bashu/clips/` 下的 MP4 和 `assets/bashu/covers/` 下的同名 WebP，角色、卡面和菜谱插图在 `assets/bashu/art/`。集锦及三段开局演示与第一关共用 `main.js` 中的弹窗播放器。分享具体招式可使用 `#bashu-分类/片段名`。新增文案时请同步更新 Noto Sans SC Black 字体子集。

## [玩法对比](https://saoss.github.io/kaiguo-game/compare/)

[30 秒实机](compare/gameplay.mp4) · [一页简报](compare/brief.pdf) · [食材合招表](https://saoss.github.io/kaiguo-game/compare/#combos)

以「选好装备，接下来怎么打」对照四款游戏。点击游戏名可查看资料来源。可点播夜市的双人合招、精英合体、首领吞食和四种大厨打法。还可查看宿敌追击、嘲讽徽章与后厨成长实机。

- 夜市 6 种食材有 15 种不同食材的搭配，另有 3 种同类合招。图鉴和对比页按同一顺序引用 18 段录像。
- 每局在一个街区选 3 道不同的菜。汉堡街 4 选 3，夜市 6 选 3，两关共 24 种不计顺序的菜单。
- `compare/` 是独立静态页面。调整数据时同步核对单页 PDF、实机字幕和分享图，更新 `headline.woff2` 字体子集。二维码指向线上对比页。
