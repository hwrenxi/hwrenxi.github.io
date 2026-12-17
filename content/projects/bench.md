---
title: MindIE 推理部署与压测工具
category: AI 与大模型
tags:
- MindIE
- 模型部署
- 压测
date: '2026-12-17'
summary: 在昇腾 310P3 上部署推理服务，对比并发变化对吞吐和时延的影响。
visibility: showcase
featured: false
cover: assets/bench.svg
---

面向昇腾 310P3 的推理服务，通过 SSH 管理部署，检查服务健康状态，再通过兼容接口发起压测。

比较两组并发设置时，先固定模型、输入长度和输出长度。把总吞吐量和首个 token 的等待时间放在一起看，就能判断提高并发给用户带来了什么变化。[查看压测方法 »](07.html)
