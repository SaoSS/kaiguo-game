# 开锅！食材大暴走

一边割草，一边把怪做成菜！体验四位大厨的不同打法，看看食材怪怎么联手出招。

[游戏官网](https://saoss.github.io/kaiguo-game/) · [四大流派](https://saoss.github.io/kaiguo-game/#builds) · [怪物联动](https://saoss.github.io/kaiguo-game/#combos) · [首领攻略](https://saoss.github.io/kaiguo-game/#boss) · [吐怪炮](https://saoss.github.io/kaiguo-game/#glutton) · [实机集锦](https://saoss.github.io/kaiguo-game/#footage)

[![《开锅！食材大暴走》宣传海报](assets/poster.jpg)](https://saoss.github.io/kaiguo-game/)

本仓库仅包含官网页面和宣传素材，由 GitHub Pages 从 `main` 分支根目录发布。可直接打开 `index.html` 预览。字体授权见 [OFL.txt](assets/fonts/OFL.txt)。

喂食图鉴的加成与游戏中 `GameData.GLUTTON_MEALS` 一致。调整数值时同步更新 `main.js` 中的 `meals` 和 `capacity`。

「怪物联动」在 `main.js` 的 `comboGroups` 中按四组维护 16 段实机演示。每招通过 `key` 对应 `assets/video/` 下的同名 MP4 和 JPG，通过 `cast` 引用 `assets/art/monsters/` 下的怪物图。为方便观察拆招，部分片段做了慢放。
