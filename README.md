# 408 复盘中心

[打开四科总目录](https://damocles1-study.github.io/kaoyan-408/) · [试试页面置换](https://damocles1-study.github.io/kaoyan-408/模拟器_页面置换.html) · [读跨科讲义](https://damocles1-study.github.io/kaoyan-408/术式408/) · [真题快刷](https://damocles1-study.github.io/kaoyan-408/术式408/真题快刷.html) · [循环队列模拟器](https://damocles1-study.github.io/kaoyan-408/模拟器_循环队列.html)

我想按章节复习四科，又想在冲刺时留下几套没做过的卷子。这个站把四科的卡片、过程模拟、错题和套卷放在一起。我长期用它复习，借助 AI 持续调整练习顺序和反馈方式。

[![点击「一键填满」后，6 个格子里有 5 个数。右侧给出了当前指针和判满公式。](./docs-preview/screen.jpg)](https://damocles1-study.github.io/kaoyan-408/模拟器_循环队列.html)

*页面截图 · 点击「一键填满」后，6 个格子里有 5 个数。右侧给出了当前指针和判满公式。 点击图片进入页面。*

<details>
<summary>展开图解</summary>

[![六格循环队列，牺牲一格与单独计数两种判满方式](./docs-preview/guide.svg)](https://damocles1-study.github.io/kaoyan-408/模拟器_循环队列.html)

</details>

**按章刷题时，怎么给最后的整卷模考留一套没见过的题？**

最早的版本只有数据结构卡片和一个页面置换模拟器。后来，题库与判分逻辑分开，四科共用一套练习程序，错题和成绩却按科保存。有一项设置特意做成了四科共享。打开[年份封存](https://damocles1-study.github.io/kaoyan-408/练习系统/封存设置.html)，点选 2024 年，再去不同科目的章节页看隐藏题数。同一张卷子拆进了四本书，少封一科都会提前见到原题。

## 备考中逐步调整的功能

「术式408」把四门课按知识依赖重新排成 52 话。做[整卷练习](https://damocles1-study.github.io/kaoyan-408/术式408/真题套卷.html)时，可以开启「本题知识点」，卡住时先看题眼和通用卡片，判分后再看本题的关键步骤与易错点。只剩十分钟，可以从 438 道记忆和短计算题里挑一组。快刷页有自己的年份开关，想保留近年卷，记得单独设置。

[四科共用引擎](https://github.com/Damocles1-study/kaoyan-408/commit/1a95023a30406f40bd2084412d6eac47255fd096) · [年份封存](https://github.com/Damocles1-study/kaoyan-408/commit/6dab4c71b4ccda47cf8e4970809dc8e88b4f94cb) · [分阶段提示](https://github.com/Damocles1-study/kaoyan-408/commit/c708813ad63c9466d3afdecd0c25fe9707df590d) · [真题快刷](https://github.com/Damocles1-study/kaoyan-408/commit/9cd17defaf07fa2946f51bf6785e479f637c540d)

## 先试一道循环队列题

数组有 6 格，为什么放入第 6 个元素时会报满？

1. 打开[循环队列模拟器](https://damocles1-study.github.io/kaoyan-408/模拟器_循环队列.html)，保持默认的指针约定。让 `front` 指向队首元素，`rear` 指向队尾后一位。
2. 选「牺牲一个单元」，点「一键填满」，再点一次「入队」。此时只存了 5 个元素，留出的一格用来区分队空与队满。
3. 换成「加 size 计数器」后重新填满。此时能存 6 个元素。再出队、入队各一次，对照环形图和下标变化。

## 接着练

- 选一科做章节题，再到该科错题本重做。[数据结构](https://damocles1-study.github.io/kaoyan-408/练习系统/index.html) · [组成原理](https://damocles1-study.github.io/kaoyan-408/练习系统/组原_index.html) · [操作系统](https://damocles1-study.github.io/kaoyan-408/练习系统/OS_index.html) · [计算机网络](https://damocles1-study.github.io/kaoyan-408/练习系统/网络_index.html)
- 想留近年真题做整卷模考，先在「真题快刷」取消「含 2024–2026」。练习系统里的主观题需要自行评判，结算后记得补上自评。

## 本地打开

下载并解压整个仓库，在浏览器中打开根目录的 `index.html`。保留子目录和脚本，单独下载章节页会缺少题库或图示。

练习记录和错题保存在当前浏览器。需要跨页统计时，建议在仓库根目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，始终从 [本机首页](http://127.0.0.1:8000/) 进入。用完在终端按 Ctrl+C 停止。

## 同一套备考工具

[英语一](https://damocles1-study.github.io/kaoyan-english/) · [数学一](https://damocles1-study.github.io/math1-review-center/) · [政治](https://damocles1-study.github.io/kaoyan-politics/)
