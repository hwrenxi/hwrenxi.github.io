---
title: 昇腾 NPU 巡检平台
category: 昇腾 NPU
tags:
- 昇腾
- NPU
- CANN
- SSH
date: '2026-12-17'
summary: 从控制端巡检多台服务器，汇总每张卡的显存、温度和健康状态。
visibility: showcase
featured: true
cover: assets/inspect.svg
---

准备部署模型时，我想先知道每台机器有几张卡、显存还剩多少、软件环境是否一致。控制端通过 SSH 调用服务器已有的工具，汇总每张卡的健康状态、功耗、温度、显存和 CANN 版本。服务器上无需常驻额外进程。

例如，同一台机器只有一张卡显存紧张，就先查这张卡上的任务。当前版本已实现巡检，自动部署和调优还在规划中。
