# 前端门禁清零批 进度

## 阶段 0 · 基线确认与施工图

- 开工 HEAD：`218d8b7`（与任务一致）；工作区干净。
- 实例：前端 8081（vite dev，接口指向临时 48083）；后端 48083 同 jar；用户 48082/80 未操作。
- 基线实测：
  - `pnpm ts:check`：**21 error / 16 组**
  - `pnpm lint:eslint:check`：**5 文件 / 6 error / 2 warning**
  - `pnpm test:smoke`：**27 passed / 0 failed（1.4m）**

### tsc 21 条施工图

| # | 文件:行 | 错误码 | 根因分类 | 处理 |
| --- | --- | --- | --- | --- |
| 1 | `src/layout/components/UserInfo/src/components/LockDialog.vue:25` | TS2339 username | 本地 store 用户类型缺字段（真类型错误） | 补 `username` |
| 2 | `src/layout/components/UserInfo/src/components/LockPage.vue:26` | TS2339 username | 同上 | 同上 |
| 3 | `src/layout/components/UserInfo/src/UserInfo.vue:29` | TS2339 username | 同上 | 同上 |
| 4 | `src/views/ai/chat/index/components/message/ConversationOutline.vue:60` | TS6133 listRef | 历史遗留未用变量 | 删除 ref/属性 |
| 5 | `src/views/ai/chat/index/components/message/MessageList.vue:124` | TS6133 MessageKnowledge | 功能已隐藏后的未用导入 | 删除导入 |
| 6 | `src/views/ai/chat/index/components/message/MessageList.vue:217` | TS6133 onDelete | 删除入口已按业务隐藏，函数残留 | 删除函数与 API 导入 |
| 7 | `src/views/ai/knowledge/knowledge/index.vue:159` | TS2339 status | 前端 VO 缺后端字段 | VO 补 `status` |
| 8 | `src/views/ai/knowledge/knowledge/index.vue:160` | TS2339 status | 同上 | 同上 |
| 9 | `src/views/ai/knowledge/knowledge/index.vue:168` | TS2551 embeddingModel | 前端 VO 缺后端字段 | VO 补 `embeddingModel?` |
| 10 | `src/views/ai/knowledge/knowledge/index.vue:188` | TS2345 number\|undefined | 模板对可选预览对象取 id | handler 接受可选并 guard |
| 11 | `src/views/ai/knowledge/knowledge/index.vue:191` | TS2345 number\|undefined | 同上 | 同上 |
| 12 | `src/views/ai/knowledge/knowledge/index.vue:310` | TS2339 status | VO 缺字段 | VO 补 `status` |
| 13 | `src/views/oa/attendance/record/index.vue:41` | TS2322 tag type string | 映射对象被推断为 string | `as const` 收窄 |
| 14 | `src/views/oa/attendance/record/index.vue:59` | TS6133 getMyAttendancePage | 未用导入 | 删除 |
| 15 | `src/views/oa/attendance/record/index.vue:63` | TS6133 message | 未用变量 | 删除 |
| 16 | `src/views/system/mail/center/index.vue:131` | TS2353 props.value | Element Plus TreeOptionProps 无 value（本地用法过时） | 移除 value，保留 node-key |
| 17 | `src/views/system/mail/center/index.vue:184` | TS2365 string\|number + number | v-for 索引类型宽 | `Number(i)+1` |
| 18 | `src/views/system/payroll/index.vue:84` | TS2322 tag type string | 映射对象被推断为 string | `as const` 收窄 |
| 19 | `src/views/system/role/index.vue:218` | TS6133 openDataPermissionForm | 未用函数（无入口） | 删除函数 |
| 20 | `src/views/system/user/index.vue:298` | TS6133 handleDeptNodeClick | 未用函数（树选择已 change） | 删除函数 |
| 21 | `src/views/system/user/UserForm.vue:24` | TS2322 any[]→never[] | ref 初始空数组推断 never[] | 显式 `number[]` |

### eslint 8 条施工图

| # | 文件:行 | 规则 | 根因 | 处理 |
| --- | --- | --- | --- | --- |
| 1 | `src/layout/components/AiFloatBall/index.vue:47` | vue/html-self-closing | 普通 div 自闭合 | 改显式闭合 |
| 2 | 同上:51 | 同上 | 同上 | 同上 |
| 3 | 同上:55 | 同上 | 同上 | 同上 |
| 4 | `src/types/auto-imports.d.ts:1` | unused eslint-disable | unplugin 生成文件头 | 生成文件纳入 ignore（非源码） |
| 5 | `src/views/ai/chat/index/components/conversation/ConversationList.vue:131` | vue/html-self-closing | span 自闭合 | 改显式闭合 |
| 6 | `src/views/ai/chat/index/components/message/ConversationOutline.vue:18` | 同上 | 同上 | 同上 |
| 7 | 同上:31 | 同上 | 同上 | 同上 |
| 8 | `src/views/ai/chat/index/components/message/MessageList.vue:34` | vue/v-on-event-hyphenation | 组件事件驼峰 | 改 `@on-confirmed` |

- 抑制登记清单：初始为空；any 新增：0；`@ts-ignore`/`eslint-disable` 新增：0。

## 阶段 1 · vue-tsc 清零（第 1 轮结束 2026-12-03 10:56）

- 逐项修复阶段 0 清单 1–21：store 用户类型补 `username`；知识库 VO 补 `status`/`embeddingModel` 并 guard 可选 id；考勤/薪资 tag 类型 `as const`；邮件 tree-select 去 `props.value`、索引 `Number()`；删未用变量/导入/函数；UserForm 空数组显式 `number[]`。
- 复测：`pnpm ts:check` **0 error / 0 组**。
- eslint：6 error → **4 error / 1 warning**（剩余为阶段 2 的自闭合标签与生成文件头，未在本阶段提前处理）。
- 冒烟：`pnpm test:smoke` **27 passed / 0 failed（1.5m）**。
- 抑制：0；新增 any：0。
- 提交：`2856af5`。

## 阶段 2 · eslint 清零（2026-12-03 10:58）

- 修复剩余 6 error / 2 warning：
  - AiFloatBall 3 个 `div` 自闭合 → 显式闭合；
  - ConversationList 1 个 `span` 自闭合 → 显式闭合；
  - ConversationOutline 2 个 `span` 自闭合 → 显式闭合（随阶段 1 文件提交）；
  - MessageList `@onConfirmed` → `@on-confirmed`（随阶段 1 文件提交）；
  - `src/types/auto-imports.d.ts` 为 unplugin 自动生成文件（含 `/* eslint-disable */` 头），与既有 `auto-components.d.ts` 同口径纳入 eslint `ignores`，不参与源码 lint；不是源码规则关闭，也不是整目录排除。
- 复测：`pnpm lint:eslint:check` **0 error / 0 warning**；`pnpm ts:check` 仍 **0 error**。
- 冒烟：`pnpm test:smoke` **27 passed / 0 failed（1.3m）**。
- 抑制登记：0；配置忽略：仅 1 个自动生成 d.ts。
- 提交：本阶段提交（见 git log）。

## 阶段 3 · 死代码与未用导出清扫（2026-12-03 11:11）

- 范围：仅 `src/views/erp`、`src/views/mes`、`src/views/oa`、`src/components` 自研目录；全仓文本搜索确认零引用。
- 删除：
  1. `src/views/erp/home/components/TimeSummaryChart.vue`：全仓 0 引用，组件名仍为上游 `MemberStatisticsCard`，属初始快照遗留。
  2. `src/views/mes/utils/constants.ts` 6 个零引用导出：`MesProFeedbackTypeEnum`、`MesWmStockTakingTaskLineStatusEnum`、`MesWmOutsourceRecptStatusEnum`、`MesWmProductProduceStatusEnum`、`MesWmWarehouseConstants`、`MesAutoCodePaddedMethodEnum`。
  3. `src/views/erp/sale/shipment/useSignAutoFinish.ts` 的 `isSignRowFilled`、`isSignItemsAllFilled` 去掉 `export`（仅文件内使用，保留实现）。
- 保留：`MesBizTypeEnum`/`MesOrderStatusConstants` 虽无外部引用，但被同文件其他枚举依赖，不删；`SaleOutItemVO` 被同文件 `SaleOutDetailVO` 依赖，保留导出。
- 验证：tsc 0 / eslint 0；冒烟 **27 passed**。
- 构建：`pnpm build:local` 在 Vite 8.1.4 / Rolldown 下稳定 panic（element-plus `easeInOutCubic` 跨 chunk），非删除引起；阶段 4 升级 Vite 8.4.1 后构建成功（12.9s）。
- 提交：本阶段提交。

## 阶段 4 · 依赖盘点与小版本升级（2026-12-03 11:20）

- `pnpm outdated`：约 50 个直接依赖可升，含多个大版本（pinia 4、vue-router 5→5.6 属 minor、vite 8.4、wangeditor 6、markdown-it 15、@vueuse 15、@types/node 26 等）。
- `pnpm audit --prod --registry https://registry.npmjs.org`：126 条（1 critical / 54 high / 56 moderate / 15 low），绝大多数为 form-create/markmap 的传递依赖；镜像源 `npmmirror` 无 audit endpoint，已切换官方源。
- 已升级并逐个验证（build:local + test:smoke）：
  1. `vite` 8.1.4 → 8.4.1（minor）：修复 Vite 8.1.4/Rolldown 在 element-plus `easeInOutCubic` 的 `compute_cross_chunk_links` panic；build 成功 12.9s。
  2. `vue-i18n` 11.4.0 → 11.4.25（minor）：修复低危 escapeParameter 公告；build + 27 smoke 通过。
  3. `dayjs` 1.11.20 → 1.11.23（patch）：build + 27 smoke 通过。
  4. `axios` 1.16.0 → 1.22.0（minor）：build + 27 smoke 通过。
  5. `echarts` 6.0.0 → 6.1.0（minor）：build + 27 smoke 通过。
- 暂不升级（登记，不执行）：
  - `element-plus` 2.13.7 → 2.14.9（minor，UI 核心，影响面大，需专项回归）；
  - `vue` 3.5.34 → 3.5.46（patch，随 element-plus 专项一起做）；
  - `vue-router` 5.0.6 → 5.6.1（minor，路由核心，需专项回归）；
  - `@form-create/designer` 3.4.0 → 3.6.0 / `@form-create/element-ui` 3.2.38 → 3.3.6（minor，BPM 表单设计器，需专项回归）；
  - 大版本：`pinia` 3→4、`@wangeditor-next/*` 5→6、`markdown-it` 14→15、`fast-xml-parser` 4→5、`@vueuse/core` 14→15、`@types/node` 25→26、`lint-staged` 16→17、`@zxcvbn-ts/core` 3→4、`dhtmlx-gantt` 9→10、`camunda-bpmn-moddle` 7→8、`vue-dompurify-html` 等；只登记待主审。
- 漏洞重点（未修）：
  - critical `cross-spawn <7.1.0`：传递路径 `@form-create/designer > js-beautify > glob > foreground-child`，无直接补丁路径；
  - high `wangeditor`（无 patched 版本，form-create 组件传递）、`glob <10.5.0`、`undici <6.24.0`（markmap/cheerio 传递）；
  - low `fast-xml-parser <=5.11.2`（需升 5 major）、`dompurify <=3.4.16`（vue-dompurify-html 传递）。
- 复测：tsc 0 / eslint 0；build 成功；smoke 27 passed。
- 提交：本阶段提交（package.json + lock + 进度）。

## 阶段 5 · 收尾复测与总报告（2026-12-03 11:23）

- 复测：`pnpm ts:check` **0 error**；`pnpm lint:eslint:check` **0 error / 0 warning**；`pnpm build:local` **成功（19.18s）**；`pnpm test:smoke` **27 passed / 0 failed（1.4m）**。
- 抑制统计：`@ts-ignore` 0、`eslint-disable` 0、新增 any 0；生成文件 ignore 1（`src/types/auto-imports.d.ts`）。
- 总报告：`overnight-work/final-report-frontend-gatezero.md`，含阶段结论、提交号、抑制登记、删除/升级清单、遗留与大版本待定项。
- 阶段 5 完成。

