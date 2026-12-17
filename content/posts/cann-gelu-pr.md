---
title: 参与 CANN 代码侦探：提交 Gelu 算子实现
category: 开源贡献与交流
tags:
- CANN
- Ascend C
- PR
date: '2026-12-18'
summary: 我参加了第 18 期代码侦探活动，把 Gelu 算子的实现提交到了 cann-outreach 仓库。这里记录题目、代码评审和社区讨论的入口。
---

我参加了第 18 期代码侦探活动，把 Gelu 算子的实现提交到了 cann-outreach 仓库。这里记录题目、代码评审和社区讨论的入口。

## 怎样检查分块有没有漏掉数据？

Gelu 对每个输入元素独立计算。看算子实现时，可以先把输入画成一条数轴，检查各核负责的区间是否首尾相接。

<div class="steps"><span>第 1 核 · 0 至 3</span><span>第 2 核 · 4 至 6</span><span>第 3 核 · 7 至 9</span></div>

这是用 10 个元素和 3 个核做的手算示例。每核先分 3 个，余下的 1 个交给第 1 核。核对时，除了看总数是否等于 10，还要检查相邻区间有没有重叠。实际分块还需考虑搬运对齐和片上空间。

## 代码与交流

可以从[第 18 题任务书](https://cannjudge.cn/cann_code_detective/challenge18-gelucustom)了解要求，在[社区活动帖](https://gitcode.com/cann/cann-learning-hub/discussions/80)查看其他参与者的讨论。我的实现和评审记录在下面的 PR 中。

[查看 GitCode PR #8059](https://gitcode.com/cann/cann-outreach/pull/8059)
