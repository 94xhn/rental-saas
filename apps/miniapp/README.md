# 租客端小程序（Taro + React）

公寓租赁系统的**租客端**，基于 Taro 4 + React + TypeScript，一套代码可编译到**微信小程序**和 **H5**。

## 功能（对应 JD：房源浏览 / 在线签约 / 微信支付 / 在线报修）

- `pages/home` 房源浏览（GET /rooms）
- `pages/mine` 我的合同 & 账单：查看合同、**在线签约**（POST /leases/:id/sign）、账单**支付**（POST /bills/:id/pay）
- `pages/repair` 在线报修（POST /repairs）

数据来自同一套 NestJS 后端（`apps/server`），通过 `src/api.ts` 用 `Taro.request` 调用。

## 运行

> 后端需先启动（见根 README）：PostgreSQL + `pnpm --filter @rental-saas/server start`（:3000）。

- **微信小程序**：`pnpm --filter @rental-saas/miniapp build:weapp`，用**微信开发者工具**打开 `apps/miniapp/dist`（appid 用测试号；后端域名需配 `TARO_APP_API` 并加入合法域名）。
- **H5**：`pnpm --filter @rental-saas/miniapp dev:h5`（:10086，devServer 已把 `/api` 代理到 :3000）。

## ⚠️ 已知工具链问题（待修，非业务代码问题）

本仓库用 **pnpm monorepo**，与 Taro 4.2 的 **vite 编译器**存在已知不兼容：

1. **weapp 构建**：`@tarojs/vite-runner` 解析 `@tarojs/plugin-platform-weapp/dist/runtime.js` 报 `MODULE_NOT_FOUND`（即使根 `.npmrc` 已设 `shamefully-hoist=true`）。
2. **H5 构建**：vite-H5 未把 app 入口脚本注入 `index.html`，页面空白。

**推荐修复路径**（任一）：
- 把编译器从 `vite` 换成 **`webpack5`**（Taro 最成熟稳定的编译器）：改 `config/index.ts` 的 `compiler: 'webpack5'`，并装 `@tarojs/webpack5-runner` 等对应依赖。
- 或在**独立（非 pnpm-workspace）目录**用 `taro init` 官方脚手架生成后再并入，规避 monorepo 下的依赖解析差异。
- 微信小程序最终都在**微信开发者工具**里真机调试，与本地 H5 预览无关。

代码（页面/接口调用/类型）已就绪，切换编译器或修正注入后即可出包。
