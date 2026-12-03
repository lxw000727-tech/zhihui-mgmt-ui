# 前端门禁清零批 最终报告

- 日期：2026-12-03
- 仓库：`E:\xm\tuopu-ui`（`lxw000727-tech/tuopu-ui`，main）
- 开工 HEAD：`218d8b7`（与任务要求一致）
- 验证实例：前端 `http://localhost:8081`（vite dev，接口指向临时 48083）；后端 48083（同 jar，报告完成后停止）；用户 48082/80 未操作
- 本批：只动前端；未改后端、未改账号密码、未触碰租户 100

## 一、结论总览

| 阶段 | 结论 | 提交 |
| --- | --- | --- |
| 0 基线/施工图 | 完成；21 tsc + 6 error/2 warning 逐条分类 | `51be6b6` |
| 1 vue-tsc 清零 | 完成；21 → **0** | `2856af5`、`9f32e78` |
| 2 eslint 清零 | 完成；6/2 → **0/0** | `9fba22b` |
| 3 死代码清扫 | 完成；删 1 组件 + 6 常量，2 导出降为内部 | `07c662c` |
| 4 依赖盘点/升级 | 完成；5 个兼容升级，大版本只登记 | `faf59ce` |
| 5 收尾 | 完成；双零 + 冒烟全绿 + 构建成功 | 本报告提交 |

## 二、门禁结果

| 检查 | 开工 | 收尾 | 结论 |
| --- | --- | --- | --- |
| `pnpm ts:check` | 21 error / 16 组 | **0 error / 0 组** | 双零 |
| `pnpm lint:eslint:check` | 5 文件 / 6 error / 2 warning | **0 error / 0 warning** | 双零 |
| `pnpm test:smoke` | 27 passed | **27 passed / 0 failed（1.4m）** | 全绿 |
| `pnpm build:local` | Vite 8.1.4 下 Rolldown panic | **成功，19.18s** | 成功 |

## 三、tsc 清零明细（21 条全部销账）

按根因分组：

1. **store 用户类型缺 username（3 条）**：`LockDialog/LockPage/UserInfo`。在 `src/store/modules/user.ts` 的 `UserVO` 补 `username: string`，初始/重置状态同步补空串。
2. **知识库 VO 缺后端字段（7 条）**：`KnowledgeVO` 补 `status`、`embeddingModel?`；预览抽屉的可选 id 传参改为 `id?: number` 并 guard。
3. **未用变量/导入/函数（7 条）**：ConversationOutline `listRef`；MessageList `MessageKnowledge` 导入、`onDelete` 函数及 API 导入；考勤 `getMyAttendancePage`、`message`；角色 `openDataPermissionForm`；用户 `handleDeptNodeClick`。
4. **Element Plus 类型/标签联合（2 条）**：考勤/薪资 `statusTagType` 映射对象加 `as const`，返回类型收窄为合法 tag union。
5. **邮件组件（2 条）**：TreeSelect 移除过时 `props.value`（`node-key=id` 已足够）；附件索引 `Number(i)+1`。
6. **UserForm 空数组推断 never[]（1 条）**：`roleIds/postIds` 显式 `number[]`。

剩余 tsc error：**0**。

## 四、eslint 清零明细（6 error / 2 warning 全部销账）

- `AiFloatBall` 3 个普通 `div` 自闭合 → 显式闭合。
- `ConversationList` 1 个 `span` 自闭合 → 显式闭合。
- `ConversationOutline` 2 个 `span` 自闭合 → 显式闭合。
- `MessageList` 组件事件 `@onConfirmed` → `@on-confirmed`（kebab-case，Vue 事件映射不行为变化）。
- `src/types/auto-imports.d.ts` 为 unplugin 自动生成文件，头部自带 `/* eslint-disable */`，与既有 `auto-components.d.ts` 同口径加入 eslint `ignores`；这是生成产物，不是源码规则关闭，也不是整目录排除。

剩余 eslint：**0 error / 0 warning**。

## 五、抑制与类型放宽登记

| 类型 | 数量 | 明细 |
| --- | --- | --- |
| `@ts-ignore` / `@ts-expect-error` | **0** | 无新增 |
| `eslint-disable` / `eslint-disable-next-line` | **0** | 无新增 |
| 新增 `any` | **0** | 无新增 |
| 配置级忽略 | **1** | `src/types/auto-imports.d.ts`（unplugin 自动生成，含生成器 eslint 头；非源码） |

说明：`src/types/auto-imports.d.ts` 本身被 `.gitignore` 忽略（`auto-*.d.ts`），不是提交源码；若不忽略，每次 `pnpm dev` 重新生成都会带回 unused-disable warning，属于对生成产物的正确工程处理。

## 六、阶段 3 删除/降级清单

| 文件/导出 | 零引用证据 | 处理 |
| --- | --- | --- |
| `src/views/erp/home/components/TimeSummaryChart.vue` | 全仓 `TimeSummaryChart` 仅自身命中；组件名仍为上游 `MemberStatisticsCard`，无任何 import/路由 | 删除 |
| `MesProFeedbackTypeEnum` | 全仓仅定义处命中 | 删除 |
| `MesWmStockTakingTaskLineStatusEnum` | 同上 | 删除 |
| `MesWmOutsourceRecptStatusEnum` | 同上 | 删除 |
| `MesWmProductProduceStatusEnum` | 同上 | 删除 |
| `MesWmWarehouseConstants` | 同上 | 删除 |
| `MesAutoCodePaddedMethodEnum` | 同上 | 删除 |
| `useSignAutoFinish.ts` 的 `isSignRowFilled` / `isSignItemsAllFilled` | 仅在定义文件内部使用 | 去掉 `export`，实现保留 |

保留并登记：`MesBizTypeEnum`、`MesOrderStatusConstants` 被同文件其他枚举依赖；`SaleOutItemVO` 被同文件 `SaleOutDetailVO` 依赖。均非零引用，未删。

验证：删除后 tsc 0 / eslint 0 / smoke 27 passed；构建在 Vite 升级后成功。

## 七、阶段 4 依赖升级与遗留

### 已升级（逐个 build + smoke）

| 包 | 原 → 新 | 类型 | 结果 |
| --- | --- | --- | --- |
| vite | 8.1.4 → 8.4.1 | minor | 修复 Rolldown `compute_cross_chunk_links` panic；build 成功 |
| vue-i18n | 11.4.0 → 11.4.25 | minor | 低危公告修复；27 smoke 通过 |
| dayjs | 1.11.20 → 1.11.23 | patch | 27 smoke 通过 |
| axios | 1.16.0 → 1.22.0 | minor | 27 smoke 通过 |
| echarts | 6.0.0 → 6.1.0 | minor | 27 smoke 通过 |

### 暂不升级（登记待主审）

- `element-plus` 2.13.7 → 2.14.9（minor，UI 核心，需专项回归）
- `vue` 3.5.34 → 3.5.46（patch，建议随 element-plus 专项）
- `vue-router` 5.0.6 → 5.6.1（minor，路由核心）
- `@form-create/designer` 3.4.0 → 3.6.0、`@form-create/element-ui` 3.2.38 → 3.3.6（minor，BPM 设计器）
- 大版本：`pinia` 3→4、`@wangeditor-next/*` 5→6、`markdown-it` 14→15、`fast-xml-parser` 4→5、`@vueuse/core` 14→15、`@types/node` 25→26、`lint-staged` 16→17、`@zxcvbn-ts/core` 3→4、`dhtmlx-gantt` 9→10、`camunda-bpmn-moddle` 7→8 等

### 漏洞盘点

- 命令：`pnpm audit --prod --registry https://registry.npmjs.org`（项目默认 npmmirror 无 audit endpoint）。
- 结果：**126 条（1 critical / 54 high / 56 moderate / 15 low）**，绝大多数为 form-create/markmap 传递依赖。
- 重点未修：
  - critical `cross-spawn <7.1.0`：`@form-create/designer > js-beautify > glob > foreground-child`，无直接补丁路径；
  - high `wangeditor`（无 patched 版本）、`glob <10.5.0`、`undici <6.24.0`（markmap/cheerio 传递）；
  - low `fast-xml-parser <=5.11.2`（需 5 major）、`dompurify <=3.4.16`（vue-dompurify-html 传递）。

## 八、构建问题说明

- 开工 `pnpm build:local` 在 Vite 8.1.4 / Rolldown 下稳定崩溃：
  `Symbol "easeInOutCubic" ... should belong to a chunk`（`compute_cross_chunk_links.rs`）。
- 不是本批删除导致；尝试过 element-plus 独立 chunk、移除自定义 codeSplitting 均无法绕过。
- 升级 Vite 8.4.1（minor）后构建成功；最终收尾构建 19.18s，无警告级别错误。
- 该升级已纳入阶段 4 清单，未改构建行为/产物结构。

## 九、遗留项

1. 依赖大版本与 UI/路由核心 minor 未升级（见第七节），需专项回归后主审决定。
2. 126 条生产依赖漏洞未清零；本批只修了 vue-i18n 低危；critical/high 多为 form-create/markmap 传递链，需要上游或 override 方案，未擅自 override。
3. `src/types/auto-imports.d.ts` 为生成产物，eslint 忽略依赖 `eslint.config.mjs` 的一条 ignore；若后续生成器变更文件名，需要同步调整。
4. 无未清零 tsc/eslint 项；无新增 any/ts-ignore/eslint-disable。

## 十、环境与约束

- 冒烟/实测使用 8081（Vite 8.4.1）+ 48083（同 jar 临时实例）；报告完成后停止 8081/48083，保留用户 80/48082。
- 未改后端、未改账号密码、未写租户 100。
- 最终 HEAD 以交付回复为准。