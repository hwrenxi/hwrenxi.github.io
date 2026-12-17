# Renxi 的技术博客

[访问博客](https://hwrenxi.github.io/) · [课程目录](https://hwrenxi.github.io/#course) · [我的作品](https://hwrenxi.github.io/#works) · [搜索文章](https://hwrenxi.github.io/#search)

我在这里记录用昇腾 NPU 跑大模型的经验，从手算一次注意力，到测量推理服务的首词延迟、吞吐量和显存占用。

![落日下的群山与湖面](dusk.svg)

## 从哪里开始读

| 你想弄清的问题 | 推荐阅读 |
| --- | --- |
| 模型怎么决定关注哪个词？ | [手算 Attention](https://hwrenxi.github.io/#attention) → [旋转位置编码 RoPE](https://hwrenxi.github.io/#rope) |
| 一个低概率词对整句话的评分影响有多大？ | [手算困惑度](https://hwrenxi.github.io/#ppl) |
| 为什么总吞吐量很高，用户还要等很久？ | [性能指标与压测方法](https://hwrenxi.github.io/#07) → [用 Profiling 定位瓶颈](https://hwrenxi.github.io/#15) |
| 长对话为什么占用更多显存？ | [KV Cache 与显存](https://hwrenxi.github.io/#08) → [批处理与调度](https://hwrenxi.github.io/#09) |

## 模型评测系列课程

[从入门到工程实战](https://hwrenxi.github.io/#course) 共 6 个模块、18 章，配有中文视频、图文讲义和 PPT。课程从一条聊天请求讲起，最后用一个[综合案例](https://hwrenxi.github.io/#18)练习如何验收推理服务。

也可以直接在仓库里阅读[课程总览](course/course.md)，或从第一章的[讲义](course/01.md)、[视频](course/01.mp4)和[课件](course/01.pptx)开始。

## 项目与实践

- 🟦 [昇腾推理工具](https://hwrenxi.github.io/#works/inspect)涵盖 NPU 巡检、Atlas 800 远程管理和 MindIE 推理压测。
- 🟩 [AgentCore-Light 桌面状态灯](https://hwrenxi.github.io/#agentcore-light)通过蓝牙把 Claude Code 的工作状态同步到桌面灯，附 Ubuntu 安装与排障笔记。
- 🟧 [ONT 与 FTTR 网关自动化测试](https://hwrenxi.github.io/#gateway-testing)介绍中国移动智能网关测试框架支持的设备类型、测试方式和报告功能。

## 本地预览与维护

博客使用原生 HTML、CSS 和 JavaScript，由 GitHub Pages 托管。无需安装前端依赖或构建。在仓库根目录运行以下命令，然后打开 <http://127.0.0.1:8000/>。

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

- 在 [index.html](index.html) 的 `<template id="posts">` 中添加文章。为每篇文章设置唯一的 `id`、分类 `data-category` 和逗号分隔的 `data-tags`。把首页摘要放在 `<section>` 前，正文放在其中。
- [blog.js](blog.js) 负责导航、搜索和文章渲染。[style.css](style.css) 控制桌面与移动端布局。
- [course/](course/) 存放讲义、课件、视频和插图。修改讲义时，记得同步更新 `index.html` 中对应的章节正文。
