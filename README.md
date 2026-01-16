<p align="center">
  <img width="120" src="./src/static/logo.png" alt="Alive Check Logo">
</p>

<h1 align="center">还活着 (Alive Check)</h1>

<p align="center">
  <b>一款关注独居人士安全的每日签到应用</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Vue-3.x-4FC08D?logo=vue.js" alt="Vue 3">
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript" alt="TypeScript">
  <img src="https://img.shields.io/badge/Uni--App-跨平台-00D8FF" alt="Uni-App">
  <img src="https://img.shields.io/badge/Pinia-持久化存储-FFD859" alt="Pinia">
  <img src="https://img.shields.io/badge/License-MIT-green" alt="License">
</p>

---

## 📖 项目简介

**还活着 (Alive Check)** 是一款专为独居人士设计的每日签到应用，灵感来源于 iOS 应用「死了么」。通过简单的每日打卡机制，让您的紧急联系人能够了解您的状态，确保您的安全。

### ✨ 核心功能

- 🟢 **一键打卡** - 简洁醒目的「我还活着」打卡按钮，配有精美动画效果
- 📊 **打卡统计** - 实时显示连续打卡天数、总打卡天数
- 📅 **日历视图** - 可视化查看历史打卡记录
- 👥 **紧急联系人** - 管理紧急联系人列表，设置通知间隔天数
- 💾 **本地存储** - 使用 Pinia 持久化存储，数据安全可靠
- 🌙 **深色主题** - 精心设计的深色界面，护眼舒适

---

## 🖼️ 应用截图

| 首页打卡 | 日历视图 | 联系人管理 | 个人设置 |
|:---:|:---:|:---:|:---:|
| 大号打卡按钮 | 月历打卡记录 | 紧急联系人列表 | 用户配置 |

---

## 🛠️ 技术栈

| 技术 | 说明 |
|------|------|
| **框架** | Uni-App + Vue 3 |
| **语言** | TypeScript |
| **构建工具** | Vite 5 |
| **状态管理** | Pinia (持久化) |
| **样式方案** | UnoCSS + SCSS |
| **代码规范** | ESLint + Prettier |
| **Git 规范** | Husky + Commitlint |

---

## 📁 项目结构

```
src/
├── api/                  # API 接口定义
├── components/           # 公共组件
├── hooks/                # 自定义 Hooks
├── http/                 # 网络请求封装
├── layouts/              # 页面布局
├── pages/                # 页面文件
│   ├── index/            # 首页（打卡）
│   ├── calendar/         # 日历页
│   ├── contacts/         # 联系人页
│   └── me/               # 我的页面
├── router/               # 路由配置
├── static/               # 静态资源
├── store/                # 状态管理
│   ├── checkin.ts        # 打卡状态
│   ├── contacts.ts       # 联系人状态
│   └── user.ts           # 用户状态
├── style/                # 全局样式
├── tabbar/               # 底部导航栏
└── utils/                # 工具函数
```

---

## 🚀 快速开始

### 环境要求

- **Node.js** >= 18
- **pnpm** >= 7.30
- **VS Code** (推荐) + Vue Official 插件

### 安装与运行

```bash
# 安装依赖
pnpm install

# 运行 H5 开发环境
pnpm dev

# 运行微信小程序
pnpm dev:mp

# 运行 APP
pnpm dev:app
```

### 构建发布

```bash
# 构建 H5
pnpm build:h5

# 构建微信小程序
pnpm build:mp

# 构建 APP
pnpm build:app
```

---

## 📱 平台兼容性

| H5 | iOS | Android | 微信小程序 | 其他小程序 |
|:---:|:---:|:---:|:---:|:---:|
| ✅ | ✅ | ✅ | ✅ | ✅ |

---

## 🎨 设计理念

### 视觉设计

- **深色主题**: 采用深蓝渐变背景 (`#1a1a2e` → `#16213e` → `#0f3460`)
- **主色调**: 活力绿色 (`#00ff88`)，象征生命与活力
- **玻璃拟态**: 半透明卡片配合模糊效果，现代感十足

### 交互体验

- **触感反馈**: 打卡成功时触发设备震动
- **动画效果**: 按钮波纹动画、成功弹跳动画
- **状态可视化**: 周打卡状态一目了然

---

## 📄 License

[MIT](./LICENSE) © 2025

---

<p align="center">
  <b>让每一天的「我还活着」成为一份安心 💚</b>
</p>
