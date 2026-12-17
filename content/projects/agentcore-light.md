---
title: 给 Claude Code 接一盏桌面状态灯
category: 智能硬件
tags:
- Claude Code
- Ubuntu
- 蓝牙
- ESP32
date: '2026-12-17'
summary: 用低功耗蓝牙连接桌面灯，让灯光跟随 Claude Code 的工作状态变化。
visibility: public
featured: true
cover: assets/agentcore-light.svg
repo: https://github.com/hwrenxi/agentcore-light-ubuntu-claude
revision: cc6ef1cfb953667f98d9f56477ee54da2a7554da
short: AgentCore-Light 桌面状态灯
---

不用切回终端，看一眼灯光就知道 Claude Code 的工作状态。我在 Ubuntu 24.04 上用 Python 和低功耗蓝牙接通了 AgentCore-Light v1。[在 GitHub 查看项目 ↗](https://github.com/hwrenxi/agentcore-light-ubuntu-claude)

## 状态怎样变成灯光？

<div class="steps"><span>Claude Code 状态</span><span>Python 蓝牙桥接</span><span>ESP32 灯效</span></div>

在我的 Ubuntu 环境中，浏览器蓝牙连接和 USB 串口写入都遇到了问题。最后我用 Python 的 `bleak` 库直连状态灯，由后台脚本定期读取本地服务的状态，再通过蓝牙发给 ESP32-C3。

## 分两步验证

先用 `agent_light_ble.py` 手动切换灯效，确认电脑能控制灯。再启动桥接服务，观察 Claude Code 的状态变化能否同步到桌面。这样就能把蓝牙连接问题和状态同步问题分开排查。

仓库里整理了安装步骤、11 种状态的演示脚本和 9 个实际遇到的问题。[阅读安装与排障笔记 »](https://github.com/hwrenxi/agentcore-light-ubuntu-claude/blob/main/SETUP_NOTES.md)
