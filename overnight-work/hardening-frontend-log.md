# 上线硬化批（前端）日志

## 步骤 0 · 盘点（2026-12-04）

- 前端 HEAD：`a1c53d0`（悬浮质感批关项后）；工作区干净。
- 本地交接文件：`E:\xm\hardening-handoff.local` 已存在，包含后端 AES 请求/响应键与文件下载签名 secret；本日志只抄键名，不抄值。
- 需改文件/键：
  - AES：`VITE_APP_API_ENCRYPT_REQUEST_KEY`、`VITE_APP_API_ENCRYPT_RESPONSE_KEY`（`.env` 占位、`.env.local` 真实值）。
  - 默认登录：`.env`/`.env.example` 的 `VITE_APP_DEFAULT_LOGIN_*`（当前为空）、`.env.local` 的 `VITE_APP_DEFAULT_LOGIN_PASSWORD`（有默认值）；`SocialLogin.vue`/`LoginForm.vue`/`RegisterForm.vue`/`MobileForm.vue` 中默认登录/租户来源。
  - RSA：`src/utils/jsencrypt.ts` 上游示例 512 位对。
  - fail-fast：`scripts/check-prod-encrypt-env.mjs`、`package.json` 的 `build:prod`、`.env.prod`。
  - 冒烟登录：`tests/smoke/*` 多处硬编码测试口令；改为未跟踪 `tests/.auth/credentials.json` 注入，账号/密码不变，断言条数不变。
- 默认值/风险盘点（不记录具体 AES 值）：
  - `.env`：AES 两个公开占位；`VITE_APP_TENANT_ID=100`（演示租户）；默认登录三项空。
  - `.env.local`：AES 旧项目值 + 默认登录密码 prefill（未跟踪）。
  - `.env.prod`：`VITE_BASE_URL=http://localhost:48080`、商城 localhost、GoView 127.0.0.1；未覆盖 tenant，生产会落到 base 的 demo tenant 100。
  - `src/views/Login/SocialLogin.vue`、`LoginForm.vue`、`RegisterForm.vue` 从 env 读取默认登录值；`MobileForm.vue` 硬编码租户名 `拓普特种织物`。
  - `src/utils/jsencrypt.ts` 为上游示例 RSA 密钥对（公钥 `MFww...`，私钥 `MIIBVA...`，512 位）。
- 冒烟登录方式：`tests/smoke/auth.setup.ts`、`login-menu.spec.ts`、`ai-audit.spec.ts`、`ai-draft.spec.ts`、`recon.spec.ts` 显式 fill/API login，不依赖登录页预填；本批仍将这些测试口令移到未跟踪文件，避免默认凭据字面量进入跟踪文件。
- el-card 等视觉令牌不在本批范围。

## 步骤 1 · AES 值承接

- 真实请求/响应键只写入未跟踪 `.env.local`；`.env` 两项改为空值，注释说明真实值只从未跟踪文件/环境变量注入；`.env.example` 保持空。
- 未跟踪性核对：`git check-ignore -v .env.local` 命中 `.gitignore:12`；提交前用脚本读取 `.env.local` 两项值扫描全部 `git ls-files`，命中 0。
- 旧值/新值残留：跟踪文件中旧 AES 值 0 命中；新 AES 值 0 命中（脚本比对，不打印值）。
- dev 登录页（临时 8085，`.env.local` 模式）加载无加密错误；后端不可用时仅网络错误，启动 48085 后为 0 console error。

## 步骤 2 · 关闭登录预填

- `SocialLogin.vue`、`LoginForm.vue`、`RegisterForm.vue` 的租户/账号/密码初始化改为空；`MobileForm.vue` 硬编码租户名改为空。
- `.env.local` 默认登录密码预填行删除；`.env`/`.env.example` 三项保持空。
- 冒烟登录口令外置：新增 `tests/smoke/credentials.ts`，从被忽略的 `tests/.auth/credentials.json` 读取；5 个 spec 全部改用 `smokePassword`，未改账号密码、未改断言。
- 发现并修复：固定租户部署下租户输入框不渲染，但 `LoginRules.tenantName` 仍必填，空预填会导致点登录无请求、无提示。改为仅在「启用租户且未固定租户 ID」时校验租户名。
- 空表单实测（8085）：用户名/密码 value 均为空，无 console error；RSA 新密文回填测试另行填充后复原。

## 步骤 3 · RSA 自有 2048 位密钥对

- `src/utils/jsencrypt.ts` 全量替换为项目自有 2048 位 PKCS#1 私钥/SPKI 公钥（随包发布，非秘密，按背景豁免）。
- 新增 `getLoginForm` 容错：解密失败/结果为空时删除 `loginForm` 缓存并返回 undefined，不再把坏密文交给登录页。
- 实测（8085）：新对 `encrypt→decrypt` 回填密码成功；用另一对 2048 位密钥生成的旧密文写入缓存后，页面正常渲染、表单为空、缓存被清除、0 console error；损坏字符串同样清缓存、不崩溃。

## 步骤 4 · 生产构建 fail-fast

- 重写 `scripts/check-prod-encrypt-env.mjs`：
  - 按 `.env → .env.local → .env.prod → .env.prod.local → process.env` 解析最终值；
  - 前置检查 AES 空/公开占位、默认登录三项非空、租户 100、任意环境值的 localhost/127.0.0.1 与默认口令/占位；
  - `--dist` 递归复扫 `VITE_OUT_DIR || dist-prod`，只扫描 js/css/html/json/svg/txt。
- 产物扫描口径修正：本机地址只匹配「带端口」形式，默认口令只匹配带引号的完整字面量，避免 axios `http://localhost` 兜底、Tinyflow 随机数字串造成永久误报；环境变量前置检查仍对任意 localhost 严格失败。
- `.env.prod`：`VITE_BASE_URL=''`（生产同源，真实域名由环境变量覆盖）、商城/GoView 置空、新增 `VITE_APP_TENANT_ID=1` 覆盖 demo 100。
- `build:prod` 串联前置检查 → build → 产物复扫。
- 实测：
  - 正例 `pnpm build:prod` 成功（14.54s），产物复扫通过；
  - 反例 `VITE_BASE_URL=http://localhost:1234 pnpm build:prod` 前置拦截；
  - 反例 `VITE_APP_DEFAULT_LOGIN_PASSWORD=admin123 pnpm build:prod` 前置拦截；
  - 产物注入 `dist-prod/__leak__.txt`（localhost:48082）后 `--dist` 拦截，删除后通过。

## 步骤 5 · 联调与门禁

- 后端就绪：`out/overnight-work/final-report-hardening-backend.md`，代码 HEAD `c545b52f`，新 jar `E:\xm\hardening-build\yudao-server\target\yudao-server.jar`（396,194,062 字节，SHA-256 `6869042614...c63c9e3`，已校验一致）。
- 临时实例：后端 48085（新 jar，`local` + `--yudao.api-encrypt.enable=true`，Redis 6380 临时实例）；前端 8085（`--mode env.local`，`VITE_BASE_URL=http://127.0.0.1:48085`）。48082/80 未操作。
- AES 实测：
  - 用前端 `.env.local` 的 32 位请求键 AES-256-ECB 加密登录体，带 `X-Api-Encrypt: true` 请求 48085 → 200/code=0/有 token；明文带加密头 → code=500，证明后端确实走解密分支；
  - `GET /infra/file/encrypt-probe` → 响应头 `X-Api-Encrypt: true`，密文用前端响应键解开为 `{ok:true,probe:"hardening-20261204"}`；前端 axios 调用返回同值，说明请求/响应链路贯通。
  - 说明：前端登录接口 `src/api/login/index.ts` 仍保留既有 `isEncrypt: false`，UI 登录请求明文；本批未改该产品行为，加密登录以 API 直连验证。
- 文件下载：`GET /infra/file/sign-url` 返回相对签名 URL；无登录态访问签名 URL 200（25 字节，内容 `hardening-upload-202...`）；去掉查询参数裸 URL 无登录态 403。
- 冒烟：`SMOKE_BASE_URL=http://localhost:8085 pnpm test:smoke` 连续两轮 **147 passed / 0 failed**（7.6m / 7.4m）。
  - 首轮 3 条失败均为 AI 聊天页请求 `http://localhost/avatar.png` 连接拒绝（admin 头像 URL 为存量数据，页面不在 80 端口时触发）；用临时 80 端口静态头像服务复现环境后复跑通过，未改测试断言/未改用户头像。
- 门禁：`pnpm ts:check` 0 error；`pnpm lint:eslint:check` 0 error/0 warning；`pnpm build:local` 成功；`pnpm build:prod` 正例成功。
- 视觉回归：1366/1600/1920 侧栏实测 248/272/288（≤3px 容差），工作台 1600 截图与三档截图存 `overnight-work/hardening-frontend-after/`；未改悬浮批令牌。

## 遗留/说明

- 前端 UI 登录不加密（既有 `isEncrypt:false`）；如需登录请求也加密，需单独改 `src/api/login/index.ts` 并回归验证码/登录流程。
- admin 用户头像为 `http://localhost/avatar.png` 存量数据；非 80 端口访问会打一条资源加载 console error。建议另批改为相对路径/上传资源，本次未动账号数据。
- 临时 48085/8085/6380/80 静态头像服务在验收后停止；48082/80 日常实例未重启、未替换。
