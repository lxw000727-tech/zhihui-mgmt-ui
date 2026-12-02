# 拓普ERP 前端

平湖拓普特种织物 ERP / MES 管理系统的前端工程（学习与内部管理用途）。

## 项目定位

- 覆盖销售、采购、库存、生产、质量、财务、原始订单、MRP、开票等业务页面。
- 前端基于开源中后台脚手架二次开发，本仓库已完成展示层去品牌化与视觉统一（Apple 式极简）。
- 配套后端为 Spring Boot 单体服务，本地默认端口 `48082`。

## 技术栈

| 依赖 | 版本 |
|---|---|
| Vue | 3.5.34 |
| Vite | 8.1.4 |
| Element Plus | 2.13.7 |
| TypeScript | 6.0.3 |
| Pinia | 3.0.4 |
| Vue Router | 5.0.6 |
| UnoCSS | 66.6.8 |

## 目录结构

```text
src/
├─ api/          # 接口封装（erp / mes / system 等）
├─ components/   # 通用组件
├─ layout/       # 布局、侧栏、顶栏
├─ router/       # 路由与路径常量
├─ store/        # Pinia 状态
├─ styles/       # 全局令牌与主题
└─ views/        # 业务页面（erp / mes / ai / system ...）
```

## 本地启动

```bash
pnpm install
pnpm dev
```

- 开发服务默认 `http://localhost:80`。
- `.env.local` 用于本地环境（固定租户 1、关闭验证码），该文件不提交仓库，也不包含任何真实密钥或口令。
- 接口地址默认指向本地后端 `http://localhost:48082`。

## 构建

```bash
pnpm build:local   # 本地环境构建
pnpm build:prod    # 生产构建（构建前会检查接口加密密钥，禁止使用公开占位值）
```

## 质量检查

```bash
pnpm ts:check
npx eslint ./src --no-cache
node scripts/check-route-paths.mjs
```

## 文档

- 开发与验收记录：`docs/`
- 视觉主题说明：`src/styles/apple-theme.scss`

## 许可

见仓库根目录 `LICENSE`。开源协议要求的声明保留，不在产品界面展示。