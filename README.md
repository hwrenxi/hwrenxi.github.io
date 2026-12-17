# Renxi 的技术博客

> 记录所学，分享所思

[访问博客](https://hwrenxi.github.io/) · [课程目录](https://hwrenxi.github.io/course.html) · [我的作品](https://hwrenxi.github.io/works.html) · [搜索文章](https://hwrenxi.github.io/search.html)

我在这里记录用昇腾 NPU 跑大模型的经验，从手算一次注意力，到测量推理服务的首词延迟、吞吐量和显存占用。

![落日下的群山与湖面](dusk.svg)

## 从哪里开始读

| 你想弄清的问题 | 推荐阅读 |
| --- | --- |
| 模型怎么决定关注哪个词？ | [手算 Attention](https://hwrenxi.github.io/attention.html) → [旋转位置编码 RoPE](https://hwrenxi.github.io/rope.html) |
| 一个低概率词对整句话的评分影响有多大？ | [手算困惑度](https://hwrenxi.github.io/ppl.html) |
| 为什么总吞吐量很高，用户还要等很久？ | [性能指标与压测方法](https://hwrenxi.github.io/07.html) → [用 Profiling 定位瓶颈](https://hwrenxi.github.io/15.html) |
| 长对话为什么占用更多显存？ | [KV Cache 与显存](https://hwrenxi.github.io/08.html) → [批处理与调度](https://hwrenxi.github.io/09.html) |

## 模型评测系列课程

[从入门到工程实战](https://hwrenxi.github.io/course.html) 共 6 个模块、18 章，配有中文视频、图文讲义和 PPT。课程从一条聊天请求讲起，最后用一个[综合案例](https://hwrenxi.github.io/18.html)练习如何验收推理服务。

也可以直接在仓库里阅读[课程总览](course/course.md)，或从第一章的[讲义](course/01.md)、[视频](course/01.mp4)和[课件](course/01.pptx)开始。

## 项目与实践

- 🟦 [昇腾推理工具](https://hwrenxi.github.io/inspect.html)涵盖 NPU 巡检、Atlas 800 远程管理和 MindIE 推理压测。
- 🟩 [AgentCore-Light 桌面状态灯](https://hwrenxi.github.io/agentcore-light.html)通过蓝牙把 Claude Code 的工作状态同步到桌面灯，附 Ubuntu 安装与排障笔记。
- 🟧 [ONT 与 FTTR 网关自动化测试](https://hwrenxi.github.io/gateway-testing.html)介绍中国电信天翼网关与中国移动智能网关的两套测试框架，结合 IPTV 组播案例讲解如何区分接收、解码和显示问题。

## 如何更新博客

```mermaid
flowchart LR
  A[公开项目更新] --> B[生成待审核草稿]
  C[私有项目] --> D[本地撰写脱敏介绍]
  B --> E[核对内容与链接]
  D --> E
  E --> F[提交 Markdown]
  F --> G[自动构建与检查]
  G --> H[GitHub Pages]
  style A fill:#dbeafe,color:#163775
  style C fill:#ffebcb,color:#743909
  style E fill:#ffebcb,color:#743909
  style H fill:#ccfbef,color:#064e41
```

新增作品时，在 [content/projects/](content/projects/) 新建一个 Markdown 文件，例如 `my-tool.md`。文件名决定页面地址 `my-tool.html`，发布后请保持稳定。

```markdown
---
title: 我的工具
date: 2026-12-18
category: 开发工具
tags: [Python, 自动化]
summary: 用一句话说明这个工具解决的问题。
featured: true
visibility: showcase
---

## 使用场景

描述一个具体问题和解决过程。
```

- 首页最多展示 3 个精选项目。可选填 `cover: assets/my-tool.svg`，建议宽高比 5∶2。默认使用通用封面。
- 只展示介绍的项目使用 `showcase`，不放源码、私仓链接或设备配置。开源作品使用 `public` 并填写 `repo`，例如 [AgentCore-Light](content/projects/agentcore-light.md)。
- 文章放在 [content/posts/](content/posts/)，无需作品专属字段。讲义、视频、课件保留在 [course/](course/)，课程流程图使用对应的预渲染 PNG，修改图示时同步替换。
- 网站按 Git 提交日期与文档日期中较新的日期显示更新。分类、标签、搜索、归档和[更新日志](https://hwrenxi.github.io/updates.html)自动生成。学习进度、播放位置和主题仅保存在当前浏览器。

## 本地预览与发布

在仓库根目录使用 Python 3.12 运行以下命令。

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python scripts/build.py
python scripts/check.py
python scripts/preview.py
```

打开 <http://127.0.0.1:8797/>。修改后重新构建并刷新。模板位于 [templates/](templates/)，生成的 `dist/` 不提交。推送到 `main` 后，[发布工作流](.github/workflows/pages.yml)自动构建、检查站内链接并部署。

## GitHub 项目同步

[每周一北京时间 09:17](.github/workflows/sync.yml) 检查已登记的公开项目。版本有变化时，在 Actions 运行结果中生成保留 14 天的 `public-review` 文件包。也可在已登录 GitHub CLI 的本机运行以下命令。

```bash
python scripts/sync.py
python scripts/sync.py owner/repository --slug my-tool
```

对照 `upstream.txt` 审核并编辑草稿，确认后移除 `draft: true`，将文稿放入 `content/projects/`。保留 `revision` 用于下次比对。私仓只生成空白介绍模板，不读取 README。草稿保存在 Git 忽略的 `drafts/` 中。公开仓库的提交记录也会公开，提交前请人工检查敏感信息。
