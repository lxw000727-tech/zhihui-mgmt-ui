# 前端冒烟扩围与收尾治理批 最终报告

- 日期：2026-12-04
- 仓库：`E:\xm\tuopu-ui`（main）
- 开工 HEAD：`f4ba4fe`（与任务要求一致）
- 验证实例：前端 8082（vite dev→48084 测试实例）、后端 48084（同 jar，测试期关闭风险验证码阈值）、生产预览 4173；用户 80/48082 未操作
- 约束：未改后端代码、未改任何账号密码、未触碰租户 100

## 一、阶段结论

| 阶段 | 结论 | 提交 |
| --- | --- | --- |
| 0 基线确认 | 完成；HEAD/双零/27 冒烟一致 | `b1bcecf` |
| 1 build:prod 收口 | 完成；L69 关闭 | `593e095` |
| 2 115 页冒烟扩围 | 完成；142 用例两遍全绿 | `ab28ab4` |
| 2 冒烟噪声治理 | 完成；外链图标 CDN 断连不计应用错误 | `67a2bc8` |
| 3 依赖安全治理 | 完成；96→8，critical 清零 | `fdd987c` |
| 4 收尾 | 完成；双零 + 142 全绿 + prod 构建 | 本报告提交 |

## 二、L69 最终判定（单列）

**判定：关闭。**

- 实际命令：`pnpm build:prod`（`node scripts/check-prod-encrypt-env.mjs && vite build --mode prod`）。
- 前置门禁：`.env` 加密开关为 true、仓库内为公开占位 key；从本机 `.env.local` 读取环境专属 key 注入进程环境（不打印、不落盘）后通过。
- 结果：`dist-prod/`，约 20M，首次 19.71s；依赖治理后复跑 19.23s，均成功。
- 原 Rolldown `compute_cross_chunk_links` panic 未再出现（Vite 8.4.1）。
- 生产产物可用性：`vite preview --mode prod --port 4173` 启动；用 Playwright 将预览页 `localhost:48080` API 转发至临时 48083，登录 + 工作台/销售订单/采购订单/产品库存/用户管理 5 页全部主区域渲染、0 error toast、0 console error。

## 三、阶段 2：115 页冒烟扩围

- 清单来源：`overnight-work/progress-frontend-full.md` 的 115 页（admin `roleRouters` 生成），落为 `tests/smoke/all-pages.data.ts`。
- 新增 `tests/smoke/all-pages.spec.ts`：每页独立用例，统一 admin，断言无 error toast、无 console error、主区域渲染。
- 用例总数：**142**（1 setup + 115 全量页 + 26 原有）。
- 连续两轮：**142 passed / 0 failed（7.1m、7.1m）**；依赖治理期间每次变更后亦全量复跑通过；收尾 **142 passed（6.6m）**。

### 页面分诊清单

| 页面 | 首轮现象 | 分类 | 处理 |
| --- | --- | --- | --- |
| `/production/cal/holiday` | 1.3s 仍全局加载，主区域未渲染 | 用例问题（等待不足） | 等待主区域最长 10s，断言不放宽 |
| `/system/area` | 页面正常，选择器未命中 | 用例问题（表格为 `el-table-v2`） | 选择器补 `.el-table-v2` |
| `/ai-knowledge/retrieval` | 菜单直开无 `knowledgeId`，弹 error 后 `router.back()`，停留旧页 | **页面真问题** | 改为页内空态「请从知识库列表进入召回测试」，不弹错/不回退 |
| 仓储多页 | 第三方图标 CDN `ERR_CONNECTION_CLOSED` 被计为 console error | 用例问题（外部资源噪声） | 仅统计本机/应用 console error，外部 CDN 不计；页面断言不变 |
| `/warehouse/query/stock-recon` | 固定断言「共 1 条」，后端差异记录变为 3 条 | 数据问题/Case 耦合 | 改为动态取首行批次筛选，断言仍有数据且筛选结果匹配批次；未放宽 |

未覆盖页面：0；115 页全部进入套件并通过。

## 四、阶段 3：依赖安全治理

- 基线重跑（官方源）：**96 条（1 critical / 41 high / 41 moderate / 13 low）**；项目默认 npmmirror 无 audit endpoint。
- 逐条分诊后，对可安全处理项逐个执行 `pnpm install → build:local → 全量 smoke`，全部通过后保留。

### 已处理

| 包 | 处理 | 级别/链 |
| --- | --- | --- |
| cross-spawn | override 7.1.0 | critical；form-create>js-beautify>glob 链 |
| glob | override 10.5.0 | high；构建链 |
| undici | override 6.29.1 | high/mod；markmap>cheerio |
| @xmldom/xmldom | override 0.8.15 | high；video.js/mpd-parser |
| dompurify | override 3.4.17 | mod/low；vue-dompurify-html |
| brace-expansion | override 2.1.7 | high；minimatch/glob |
| nanoid | override 3.3.18 / 5.1.16 | high；postcss/wangeditor |
| linkify-it | override 5.0.2 | high；markdown-it |
| picomatch | override 4.0.4 | high；pinia/persistedstate |
| defu | override 6.1.5 | high；同上 |
| js-cookie | override 3.0.7 | high；js-beautify |
| postcss | override 8.5.23 | high；Vue compiler-sfc |
| source-map-js | override 1.2.2 | high；Vue compiler-core |
| yaml | override 2.8.3 | mod；markmap-lib |
| qs | 升 6.16.1 | direct，mod×4 |
| fast-xml-parser | 升 4.5.7 | direct，mod |
| markdown-it | 升 14.3.3 | direct minor |
| vue | 升 3.5.46 | patch；server-renderer 链 |

### 处理前后

| 级别 | 前 | 后 |
| --- | --- | --- |
| critical | 1 | **0** |
| high | 41 | **1** |
| moderate | 41 | **5** |
| low | 13 | **2** |
| 合计 | **96** | **8** |

### 剩余 8 条

| 包 | 级别 | 未处理原因 | 可达性/残余风险 |
| --- | --- | --- | --- |
| wangeditor 4.7.15 | high | 上游无 patched 版本 | 富文本编辑器运行时可达；需替换编辑器或等上游 |
| katex 0.16.33 | low | 0.16→0.18 跨小版本，markmap 有 breaking 风险 | AI 思维导图渲染可达；低危 |
| minimatch 9.0.9 | moderate×2 | 需跨大版本，js-beautify 构建链 | 设计器/构建链，页面非直接输入 |
| glob 10.5.0 | moderate | 需跨大版本 | 同上 |
| i18next 23.16.8 | moderate | 需大版本，wangeditor-next 内部链 | 富文本编辑器国际化可达 |
| fast-xml-parser 4.5.7 | low+moderate | 需 5 major；4.x 已到最高补丁 | `ProcessDesigner.vue` import 已注释，当前代码不调用 |

## 五、收尾与门禁

- `pnpm ts:check`：**0 error**。
- `pnpm lint:eslint:check`：**0 error / 0 warning**。
- `pnpm test:smoke`：**142 passed / 0 failed（6.6m）**；套件仍通过 `pnpm test:smoke` 一键运行。
- `pnpm build:prod`：成功（19.23s）；`dist-prod/`。
- 未删除既有用例、未放宽页面断言；新增的等待/选择器/外部 CDN 过滤均有明确分诊理由。

## 六、环境说明

- 长时间 115 页巡检触发后端风险验证码（登录日志 BAD_CREDENTIALS/CAPTCHA_REQUIRED），为保证五账号真实 UI 登录可重复，使用临时测试实例 **48084**（同 jar，`yudao.login-captcha.fail-threshold=99999`、`window-minutes=0`）+ 前端 **8082**；未改账号密码、未改后端代码，页面断言未放宽。
- 生产预览 4173；API 通过测试路由转发到临时后端。
- 报告完成后停止 8082/48084/4173/8083 等临时进程；保留用户 80/48082。

## 七、提交清单

| 内容 | 提交 |
| --- | --- |
| 阶段 0 基线 | `b1bcecf` |
| 阶段 1 build:prod 收口 | `593e095` |
| 阶段 2 115 页扩围 | `ab28ab4` |
| 冒烟 CDN 噪声治理 | `67a2bc8` |
| 阶段 3 依赖治理 | `fdd987c` |
| 对账用例数据解耦 | `bbd40f3` |
| 本报告 | 提交后 final HEAD 以交付回复为准 |