# 开锅！食材大暴走

[打开官网](https://saoss.github.io/kaiguo-game/) · [30 秒三城实机](compare/gameplay.mp4) · [我为什么做这款游戏](https://saoss.github.io/kaiguo-game/#story)

在汉堡街，生菜接住了你刚躲开的鸡蛋。再往前走两步，能不能让吐司把它俩夹成早餐？

[杭州 · 汉堡街](https://saoss.github.io/kaiguo-game/#street)　→　[广州 · 广府茶楼](https://saoss.github.io/kaiguo-game/#tea)　→　[成都 · 巴蜀夜市](https://saoss.github.io/kaiguo-game/#bashu)

[![《开锅！食材大暴走》宣传海报](assets/poster.jpg)](https://saoss.github.io/kaiguo-game/)

## 实机和攻略

[怪物联动的 53 段实机](https://saoss.github.io/kaiguo-game/#combos)可以按关卡选招。先看杭州的[培根骑蛋](https://saoss.github.io/kaiguo-game/#combos/street/ride)、广州的[开折扇](https://saoss.github.io/kaiguo-game/#combos/tea/pair-06)和成都的[火烧连营](https://saoss.github.io/kaiguo-game/#combos/bashu/pair-03)。

在广州，看[凤爪怎么把肠粉抖成折扇](assets/video/tea.mp4)。等醒狮王张嘴，试试[往金鼻尖迈一步](assets/video/nose.mp4)。在成都，同一块豆腐，抢先下锅能做出[香煎豆腐](https://saoss.github.io/kaiguo-game/#bashu-menu/seared-tofu)，让蛙三爷吞了就得小心[金脸连招](https://saoss.github.io/kaiguo-game/#bashu-frog/gold)。

[四位大厨](https://saoss.github.io/kaiguo-game/#builds) · [怪物联动](https://saoss.github.io/kaiguo-game/#combos) · [借怪做菜](https://saoss.github.io/kaiguo-game/#kitchen) · [夜市图鉴](https://saoss.github.io/kaiguo-game/#bashu-guide) · [玩法对比](https://saoss.github.io/kaiguo-game/compare/) · [一页简报](compare/brief.pdf)

视频取自游戏开发版，含练习场、成型配装、指定怪群、走位演示和慢放。开发手记中由 AI 调节怪物分布和搭档的想法仍在构思中。

## 维护官网

这个仓库仅包含静态官网及宣传素材。GitHub Pages 从 main 分支根目录发布。可在仓库根目录运行静态 HTTP 服务预览。字体授权见 [OFL.txt](assets/fonts/OFL.txt)。

首页与三城实机使用同一个播放器。三城入口保存在 index.html，切换和分享逻辑在 main.js，样式在 journey.css。怪物联动区按关卡复用一个播放器，可以直接分享招式。汉堡街的 17 段演示含借怪反击和强敌拆招。茶楼和夜市各 18 组双人合招，数据分别见 assets/tea/pairs.js 和 assets/bashu/pairs.js。两份数据的行序对应素材编号，修改首页展示顺序时保留原编号。夜市图鉴和玩法对比页也会读取夜市的合招数据。

更新玩法时请同步检查 compare/ 下的一页简报和分享图，以及两个页面的中文字体子集。
