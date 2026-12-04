# 上线硬化批（前端）· 最终报告

- 日期：2026-12-04
- 仓库：`E:\xm\tuopu-ui`（main，push `lxw000727-tech/tuopu-ui`）
- 开工 HEAD：`a1c53d0`（悬浮质感批）
- 后端依赖：`final-report-hardening-backend.md`，代码 HEAD `c545b52f`，新 jar `E:\xm\hardening-build\yudao-server\target\yudao-server.jar`（396,194,062 字节，SHA-256 `6869042614...c63c9e3`，已校验）
- 联调实例：后端 **48085**（新 jar，`local` + AES 开启，Redis **6380** 临时）、前端 **8085**；48082/80 未操作
- 约束：未改后端、未改任何账号密码、未写租户 100、未改业务功能/接口契约；悬浮批视觉令牌未动

> **切换警告：切换完成（后端新 jar 正式上线）前，不要单独重启日常前端 dev。** 正确顺序：① 后端环境变量已就位 → ② 前端本批新值上线 → ③ 同时切换后端新 jar 与前端 dev。

## 一、阶段结论

| 步骤 | 内容 | 状态 |
| --- | --- | --- |
| 0 | 交接盘点、AES/默认凭据/RSA/localhost/demo 租户扫描 | 完成 |
| 1 | AES 值承接，真实值只进未跟踪 `.env.local` | 完成 |
| 2 | 关闭登录预填 + 测试口令外置 | 完成 |
| 3 | 项目自有 2048 位 RSA 对 + 旧密文容错 | 完成 |
| 4 | 生产构建 fail-fast（环境 + 产物） | 完成 |
| 5 | 新 jar 联调（AES/文件下载）+ 冒烟/门禁/视觉回归 | 完成 |

## 二、步骤 1：AES 值承接

- 真实请求键/响应键只写入未跟踪 `.env.local`；`.env` 两项改为空值，`.env.example` 保持空。
- 提交前双查：
  - `git check-ignore -v .env.local` → `.gitignore:12` 命中；
  - 读取 `.env.local` 两项真实值扫描全部 `git ls-files` → **0 命中**；
  - 跟踪文件中旧 AES 值/公开占位 → **0 命中**。
- 前端 `.env.local` 的 AES 开启、算法 AES、头名 `X-Api-Encrypt` 与后端一致。

## 三、步骤 2：关闭登录预填

- `SocialLogin.vue`、`LoginForm.vue`、`RegisterForm.vue` 的租户/用户名/密码初始值置空；`MobileForm.vue` 硬编码租户名置空；`.env.local` 默认登录密码行删除。
- 登录页实测（8085，`.env.local` 模式）：用户名、密码 value 均为空，console error 0；截图 `overnight-work/hardening-frontend-after/login-empty.png`。
- 冒烟口令外置：新增 `tests/smoke/credentials.ts`，从被 `.gitignore` 忽略的 `tests/.auth/credentials.json` 读取；5 个 spec 的硬编码测试口令全部替换为 `smokePassword`，账号与断言不变。
- **关键修复**：固定租户部署下租户输入框不渲染，但 `LoginRules.tenantName` 仍必填，空预填会导致点登录无请求且无提示。已改为仅在「启用租户且未固定 `VITE_APP_TENANT_ID`」时校验租户名。

## 四、步骤 3：RSA 自有密钥对

- `src/utils/jsencrypt.ts` 的上游 512 位示例对整体替换为项目自有 **2048 位** PKCS#1 私钥 / SPKI 公钥；按背景豁免随包发布，不适用“真实值只进本地文件”。
- `getLoginForm` 增加容错：解密失败或结果为空时删除 `loginForm` 缓存并返回 undefined。
- 实测（8085）：
  - 新对 `encrypt → decrypt` 回填用户名/密码成功（截图 `login-remember-filled.png`）；
  - 用另一对 2048 位密钥生成的旧密文写入缓存 → 页面正常、表单为空、缓存清除、0 console error（`login-old-cipher.png`）；
  - 损坏字符串 → 同样清缓存、不崩溃。

## 五、步骤 4：生产构建 fail-fast

- `scripts/check-prod-encrypt-env.mjs` 重写：
  - 解析顺序 `.env → .env.local → .env.prod → .env.prod.local → process.env`；
  - 前置检查：AES 空/公开占位、默认登录三项非空、租户 100、任意环境值含 localhost/127.0.0.1 或默认口令/占位；
  - `--dist` 递归扫描 `VITE_OUT_DIR || dist-prod` 的 js/css/html/json/svg/txt。
- 产物扫描口径：本机地址只匹配「带端口」形式、默认口令只匹配带引号的完整字面量，避免 axios `http://localhost` 兜底、Tinyflow 随机数字串造成永久误报；环境变量前置检查仍严格。
- `.env.prod`：`VITE_BASE_URL=''`（生产同源，真实域名由环境变量覆盖）、商城/GoView 置空、新增 `VITE_APP_TENANT_ID=1` 覆盖 demo 100。
- `build:prod` 串联前置检查 → build → 产物复扫。
- 实测结果：

| 场景 | 结果 |
| --- | --- |
| `pnpm build:prod` 正例 | 成功（14.54s），产物复扫通过 |
| `VITE_BASE_URL=http://localhost:1234 pnpm build:prod` | 前置拦截：`VITE_BASE_URL 含本机地址` |
| `VITE_APP_DEFAULT_LOGIN_PASSWORD=admin123 pnpm build:prod` | 前置拦截：默认登录值 + 默认口令 |
| `dist-prod/__leak__.txt` 注入 `localhost:48082` + `--dist` | 拦截：`__leak__.txt 含 本机地址` |

## 六、步骤 5：联调实测

### 6.1 AES 加密登录与响应

用前端 `.env.local` 的 32 位请求键 AES-256-ECB 加密登录体，带 `X-Api-Encrypt: true` 请求 48085：

- 加密登录：HTTP 200 / code=0 / 有 accessToken；
- 明文带加密头：code=500，证明后端确实走解密分支而非忽略；
- `GET /infra/file/encrypt-probe`：响应头 `X-Api-Encrypt: true`，密文用前端响应键解开为 `{ok:true,probe:"hardening-20261204"}`；前端 axios 调用同样返回该对象。
- **口径说明**：前端登录接口 `src/api/login/index.ts` 既有 `isEncrypt: false`，UI 登录请求保持明文；本批未改该产品行为，“加密登录”以 API 直连验证。若要 UI 登录也加密，需另批修改并回归验证码/登录流程。

### 6.2 文件下载（后端路线 B：HMAC 签名）

- `GET /infra/file/sign-url` 返回相对签名 URL（含 `expire/tenant/sign`）；
- 无登录态访问签名 URL：**200**，25 字节，内容 `hardening-upload-202...`；
- 去掉查询参数的裸 URL 无登录态：**403**；
- 上传/直传回填 URL 已由后端正向签名，前端下载链接可直接使用，无需新增路由。

### 6.3 冒烟

- `SMOKE_BASE_URL=http://localhost:8085 pnpm test:smoke` 连续两轮：**147 passed / 0 failed**（7.6m / 7.4m）。
- 首轮 3 条 AI 聊天页失败均因 `http://localhost/avatar.png` 连接拒绝：admin 头像 URL 为存量数据，页面不在 80 端口时触发；用临时 80 端口静态头像服务补齐环境后复跑通过。**未改测试断言、未改用户头像/账号数据。**

## 七、门禁与视觉回归

- `pnpm ts:check`：**0 error**。
- `pnpm lint:eslint:check`：**0 error / 0 warning**。
- `pnpm build:local`：成功（13.22s）。
- `pnpm build:prod`：正例成功（14.54s）+ 产物复扫通过。
- 侧栏三档实测：1366→**248px**、1600→**272px**、1920→**288px**（≤3px 容差）。
- 截图：`overnight-work/hardening-frontend-after/sidebar-{1366,1600,1920}.png`、`workbench-1600.png`；悬浮批令牌未改。

## 八、变更清单

| 文件 | 变更 |
| --- | --- |
| `.env` | AES 两项真实值改为空；注释说明真实值来源 |
| `.env.prod` | 同源 base、空商城/GoView、租户 1 覆盖 demo 100 |
| `src/utils/jsencrypt.ts` | 项目自有 2048 位 RSA 对 |
| `src/utils/auth.ts` | 旧/坏密文清缓存容错 |
| `src/views/Login/*` | 关闭默认登录/租户预填；固定租户不校验租户名 |
| `scripts/check-prod-encrypt-env.mjs` | 环境 + 产物 fail-fast 重写 |
| `package.json` | `build:prod` 串联产物复扫 |
| `tests/smoke/credentials.ts` + 5 个 spec | 测试口令从未跟踪文件注入 |

## 九、遗留与建议

1. **UI 登录请求仍不加密**（既有 `isEncrypt:false`）；如需全链路加密登录，另批修改并回归验证码/登录流程。
2. **admin 头像为 `http://localhost/avatar.png` 存量数据**；非 80 端口会打一条资源 console error。建议另批改为相对路径/上传资源，本次未改账号数据。
3. `.env.prod` 的正式部署域名、上传/商城/GoView 地址需由部署环境变量注入；空值是有意为之，避免把 localhost 打进产物。
4. 切换顺序必须遵守本报告顶部警告；本批未重启 48082、未替换其 jar。

## 十、临时资源

联调完成后停止：后端 48085、前端 8085、Redis 6380、80 端口临时头像服务；临时脚本与截图不提交。最终 HEAD 以交付回复为准。