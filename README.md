# 408 复盘中心

**[立即体验循环队列](https://damocles1-study.github.io/kaoyan-408/模拟器_循环队列.html)** · [做三道原创题](https://damocles1-study.github.io/kaoyan-408/练习系统/演示练习.html) · [四科目录](https://damocles1-study.github.io/kaoyan-408/) · [年份封存](https://damocles1-study.github.io/kaoyan-408/练习系统/封存设置.html)

六格数组，为什么第六个数放不进去？这是我备考 408 时长期用的复习站。遇到总算错的题，我先在模拟器里走几步，再关掉提示重做，最后把错因留给下一轮。

[![队列中已有五个元素，再次入队被拒绝。右侧显示两个指针和判满条件。](docs/screenshots/queue.png)](https://damocles1-study.github.io/kaoyan-408/模拟器_循环队列.html)

保持默认设置，点「一键填满」，再点「入队」。此时 `front = 0`、`rear = 5`，再走一格就会追上队首。换成「加 size 计数器」后，六个位置都能用。再试试让两个指针分别指向队首、队尾，观察队空时的下标。

## 再走一遍内存里的过程

[![页面置换第九步，访问页 2 触发缺页，FIFO 选中页 7 换出。](docs/screenshots/paging.png)](https://damocles1-study.github.io/kaoyan-408/模拟器_页面置换.html)

[页面置换模拟器](https://damocles1-study.github.io/kaoyan-408/模拟器_页面置换.html)里选 3 个物理块，输入 `4,8,2,4,7,2,4,8,2,5,8,2`，点「应用」。走到第 5 步之前先猜，第四次访问命中了 4，下一次还会换走它吗？用 FIFO、LRU 各跑一次，答案就在下方每一列里。

同样可以逐步查看 [KMP 的回退](https://damocles1-study.github.io/kaoyan-408/模拟器_KMP.html)、[二叉树遍历](https://damocles1-study.github.io/kaoyan-408/模拟器_二叉树遍历.html)和[地址转换](https://damocles1-study.github.io/kaoyan-408/模拟器_地址转换.html)。全站有 9 个模拟器页面。

## 从一次选错开始

[试做「指针和页框」](https://damocles1-study.github.io/kaoyan-408/练习系统/演示练习.html)，这三道原创题和四科练习使用[同一个判分程序](练习系统/engine.js)。演示只在当前标签页保存，按下列顺序试不会改动日常练习记录。

[![第一题误选 A 后展开核对，标记「指针含义记反」，可跳回模拟器验算。](docs/screenshots/review.png)](https://damocles1-study.github.io/kaoyan-408/练习系统/演示练习.html)

1. 第一题先选 A，展开「看核对」，标一下自己是记反了指针，还是漏看了边界。点「错题本」再做一次，答对后就会移出待重做列表。
2. 回到「做一组」，切换考试模式，交卷后再看答案。最后一道画图题由自己评判，补上自评后，这次结算会同步更新。
3. 打开「复盘统计」，看未掌握的知识点和主动标记的错因。反复错在同一个地方，下一次就从那里开始。

[![四次演示结算的正确率、两个待重做知识点和两种错因。](docs/screenshots/stats.png)](https://damocles1-study.github.io/kaoyan-408/练习系统/演示练习.html)

图中是独立浏览器里做了四轮演示的结果。新标签页从空记录开始，点击图片可从第一题试起。

## 给最后的模考留两套卷

[![封存 2022 和 2024 两年后，四科章节练习共隐藏 94 项。](docs/screenshots/reserve.png)](https://damocles1-study.github.io/kaoyan-408/练习系统/封存设置.html)

[最初的版本](https://github.com/Damocles1-study/kaoyan-408/commit/ad5750ae64ae3f451c8e65b1ba9818cbe96b37de)只有数据结构卡片和一个页面置换模拟器。后来我借助 AI 把练习扩展到四科，[共用判分程序、分开保存错题](https://github.com/Damocles1-study/kaoyan-408/commit/1a95023a30406f40bd2084412d6eac47255fd096)。但同一年的卷子被拆进了四门课，按章刷完，到冲刺时就没剩下几套没见过的卷子了。

所以[年份封存](https://github.com/Damocles1-study/kaoyan-408/commit/6dab4c71b4ccda47cf8e4970809dc8e88b4f94cb)反而要四科共享。一次点选，章节、随机题和错题本一起过滤，工具条还会说明本页少了几题。图中的「封存推荐年份」会真实修改练习系统的设置，再点年份即可撤回。**它只管练习系统**，要保留近年整卷，记得另行关闭「术式408」快刷里的近年题。

整卷练习也经历了类似调整。我有时只想知道该用哪个知识点，提前看到完整解答就没法继续做了。现在[做题时先给题眼与通用卡片](https://github.com/Damocles1-study/kaoyan-408/commit/c708813ad63c9466d3afdecd0c25fe9707df590d)，判分后才补上关键步骤和容易出错的地方。

## 如果两种解法算出了不同结果

页面之外还有一组小程序，用另一种算法核对答案。例如[单链表右移](术式408/_build/mock/chk/listrot.c)把指针重接后的顺序逐项和数组下标对比，[二叉树宽度](术式408/_build/mock/chk/width.c)用按深度计数的结果检查层序遍历。前者只生成长度 2 至 41、移动 1 至 n−1 位的链表，空表和移动整圈都不在这组用例里。

检查同步问题时，[Python 枚举器](工具/pv.py)把各进程执行到哪一步、信号量和共享变量记成一个状态，沿所有能执行的下一步搜索。有些例子刻意交换加锁顺序，只有找到预期中的死锁才算通过。循环次数和进程数有限，结论只适用于给定模型。

## 本机运行与核对

在仓库根目录启动静态服务，无需构建。打开 [本机首页](http://127.0.0.1:8000/)，用完按 Ctrl+C 停止。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

要修改年份统计，可用 Python 3 运行 `python3 工具/year_counts.py`。它只提取年度题数，打开封存页不需要先加载四科题库。以下测试在另一个终端执行，浏览器测试还需 Node.js、Google Chrome 和 Playwright。

```sh
python3 工具/year_counts.py --check
npm install --no-save --package-lock=false playwright
node tests/practice.cjs
```

[浏览器测试](tests/practice.cjs)覆盖 5 种数组格数、3 种指针约定和 3 种判满策略的全部 45 个组合，同时验证重复结算、自评回填、错题重做、演示记录隔离及四科年份过滤。

安装 Clang 或 GCC 后，可另跑 `python3 tests/check_models.py`。它会在临时目录编译四个 C 程序，并检查 39 个同步模型和 67 项内存管理计算。[核验脚本](tests/check_models.py)不访问浏览器记录。

日常练习存在当前浏览器的 `localStorage`。换设备前可从各科「我的统计」分别导出备份。封存设置要在新设备单独选择。本站仅作个人学习用途，既有教材、题目及配图的权利归各自权利人，在线版保留本机资料的出处，未附对应 PDF。截图仅展示模拟器、原创演示与年份汇总。
