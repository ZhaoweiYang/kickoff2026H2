# 2026 下半年规划 · AI Native 宣讲 Slides

一套高科技风格、黑色背景的网页版宣讲幻灯片，用于「2026 下半年规划」战略宣讲。

> 吃透 AI 红利 · 打造 AI Native 组织 · 高速多品开发

## 在线预览

部署到 GitHub Pages 后访问：

**https://zhaoweiyang.github.io/kickoff2026H2/**

## 内容大纲（10 页）

1. 封面 — 2026 下半年规划
2. 灵魂拷问 — 我个人和公司，正在吃 AI 的红利吗？
3. 历史的红利 — 移动互联网 / 摩尔定律 / 带宽 / AI
4. 行业变化 — SaaS 行业正在发生的 5 个变化
5. 两个重点 — AI Native 团队 + 高速多品商业模式
6. 重点一 · 原则 — AI 先做 60 分，人做后 40 分
7. 重点一 · 效率放大器 — AI 60→90，人 40→10
8. 重点二 · 商业模式 — N 个产品 ×3 渠道杠杆
9. 目标 — 个人 / 公司的下半年目标
10. 结语 — AI 红利，现在就吃

## 操作方式

- **翻页**：`←` / `→` / `空格` / 上下方向键，或点击左右箭头、右侧导航圆点
- **全屏**：`F` 键或右下角按钮（演讲时建议全屏）
- **跳页**：地址栏 `#3` 直达第 3 页
- 支持鼠标滚轮、触屏滑动

## 设计 / 技术

- 纯静态：原生 HTML / CSS / JavaScript，无构建步骤、无框架依赖
- 「神经星座」动态背景：基于 Canvas 的粒子网络，全程贯穿、不随翻页重置
- 配色：电光青 `#22D3EE` · 紫 `#8B5CF6` · 青绿 `#34E0C4` · 暖琥珀 `#FFB454`（代表「人的 40 分」）
- 字体：Space Grotesk + JetBrains Mono + Noto Sans SC（含系统字体回退）
- 已适配响应式与 `prefers-reduced-motion`

## 本地预览

```bash
python3 -m http.server 8000
# 浏览器打开 http://localhost:8000
```

## 部署

推送到 `main` 分支后，GitHub Actions（`.github/workflows/deploy.yml`）会自动构建并发布到 GitHub Pages。
