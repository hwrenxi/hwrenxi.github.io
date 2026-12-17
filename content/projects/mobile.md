---
title: 中国移动智能网关自动化测试
summary: 通过管理页面、设备回读和网络连通性测试，验证网关配置是否生效。
tags:
- ONT
- FTTR
- Playwright
- pytest
- SSH
date: '2026-12-17'
category: 自动化测试
visibility: showcase
cover: assets/mobile.svg
---

这套框架按 ONT 单网关、FTTR 主网关和从网关组织用例，重点检查 Web 管理页面、设备状态和网络连通性。

* **页面操作**　用 Playwright 驱动浏览器，采用页面对象模式（Page Object）集中维护页面元素和常用操作。接入新机型时，先核对登录页面的元素定位和连接配置。
* **设备核对**　通过 Telnet 或 SSH 读取设备状态，再用 Ping 检查目标是否可达。
* **失败排查**　测试失败时自动截图，结合 Allure 和 pytest-html 报告中的失败步骤，回看当时的页面状态。

[对照阅读 · 天翼网关与 IPTV 测试](gateway-testing.html)
