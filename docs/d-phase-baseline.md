# D 期基线快照（d-phase baseline）

> 本文件是本批（D 期）唯一对照基线。后续各章一律做**身份对账**（文件+错误码 / 文件+规则），不认总数。
> 生成命令：`pnpm ts:check`、`npx eslint ./src --no-cache -f json`

## 0. 环境预检

| 项 | 结果 |
|---|---|
| dev 服务 80 端口 | LISTENING（PID 33380） |
| 后端 48082 端口 | LISTENING（PID 39940），`system/tenant/get-id-by-name` 返回 HTTP 200 |
| 仓库 | `E:/xm/tuopu-ui`，分支 main，与 origin/main 同步，HEAD `01919f1` |
| 工作区 | 干净 |

## 1. vue-tsc 基线

- 报错总数：**31** 条
- 身份组合（文件 + 错误码）去重后：**24** 组

| # | 文件 | 行:列 | 错误码 | 摘要 |
|---|---|---|---|---|
| 1 | `src/layout/components/UserInfo/src/components/LockDialog.vue` | 25:48 | error TS2339 | Property 'username' does not exist on type '{ id: number; avatar: string; nickname: string; deptId:  |
| 2 | `src/layout/components/UserInfo/src/components/LockPage.vue` | 26:48 | error TS2339 | Property 'username' does not exist on type '{ id: number; avatar: string; nickname: string; deptId:  |
| 3 | `src/layout/components/UserInfo/src/UserInfo.vue` | 29:48 | error TS2339 | Property 'username' does not exist on type '{ id: number; avatar: string; nickname: string; deptId:  |
| 4 | `src/views/ai/chat/index/components/message/ConversationOutline.vue` | 60:7 | error TS6133 | 'listRef' is declared but its value is never read. |
| 5 | `src/views/ai/chat/index/components/message/MessageList.vue` | 117:1 | error TS6133 | 'MessageKnowledge' is declared but its value is never read. |
| 6 | `src/views/ai/chat/index/components/message/MessageList.vue` | 210:7 | error TS6133 | 'onDelete' is declared but its value is never read. |
| 7 | `src/views/ai/knowledge/knowledge/index.vue` | 159:37 | error TS2339 | Property 'status' does not exist on type 'KnowledgeVO'. |
| 8 | `src/views/ai/knowledge/knowledge/index.vue` | 160:27 | error TS2339 | Property 'status' does not exist on type 'KnowledgeVO'. |
| 9 | `src/views/ai/knowledge/knowledge/index.vue` | 168:25 | error TS2551 | Property 'embeddingModel' does not exist on type 'KnowledgeVO'. Did you mean 'embeddingModelId'? |
| 10 | `src/views/ai/knowledge/knowledge/index.vue` | 188:64 | error TS2345 | Argument of type 'number \| undefined' is not assignable to parameter of type 'number'. |
| 11 | `src/views/ai/knowledge/knowledge/index.vue` | 191:44 | error TS2345 | Argument of type 'number \| undefined' is not assignable to parameter of type 'number'. |
| 12 | `src/views/ai/knowledge/knowledge/index.vue` | 310:22 | error TS2339 | Property 'status' does not exist on type 'KnowledgeVO'. |
| 13 | `src/views/erp/stock/stock/index.vue` | 172:46 | error TS2339 | Property 'productName' does not exist on type 'StockVO'. |
| 14 | `src/views/Login/components/LoginForm.vue` | 78:7 | error TS6133 | 'message' is declared but its value is never read. |
| 15 | `src/views/mes/home/HomeKpiCards.vue` | 41:27 | error TS2339 | Property 'dot' does not exist on type '{ text: string; } \| { text: string; dot: string; } \| { text |
| 16 | `src/views/mes/home/HomeKpiCards.vue` | 41:81 | error TS2339 | Property 'dot' does not exist on type '{ text: string; } \| { text: string; dot: string; } \| { text |
| 17 | `src/views/mes/home/index.vue` | 94:48 | error TS2339 | Property 'username' does not exist on type '{ id: number; avatar: string; nickname: string; deptId:  |
| 18 | `src/views/mes/home/index.vue` | 107:39 | error TS2345 | Argument of type '{ workOrderActiveCount: number; workOrderPrepareCount: number; workOrderFinishedCo |
| 19 | `src/views/mes/qc/ipqc/index.vue` | 257:5 | error TS2322 | Type 'string' is not assignable to type 'undefined'. |
| 20 | `src/views/mes/wm/returnsales/ReturnSalesForm.vue` | 36:41 | error TS2339 | Property 'erpReturnNo' does not exist on type '{ id: number \| undefined; code: undefined; name: und |
| 21 | `src/views/mes/wm/returnsales/ReturnSalesForm.vue` | 39:41 | error TS2339 | Property 'erpOutNo' does not exist on type '{ id: number \| undefined; code: undefined; name: undefi |
| 22 | `src/views/mes/wm/returnsales/ReturnSalesForm.vue` | 291:5 | error TS2353 | Object literal may only specify known properties, and 'erpReturnNo' does not exist in type '{ id: nu |
| 23 | `src/views/oa/attendance/record/index.vue` | 41:20 | error TS2322 | Type 'string' is not assignable to type '"primary" \| "success" \| "warning" \| "info" \| "danger" \ |
| 24 | `src/views/oa/attendance/record/index.vue` | 59:29 | error TS6133 | 'getMyAttendancePage' is declared but its value is never read. |
| 25 | `src/views/oa/attendance/record/index.vue` | 63:7 | error TS6133 | 'message' is declared but its value is never read. |
| 26 | `src/views/system/mail/center/index.vue` | 131:40 | error TS2353 | Object literal may only specify known properties, and 'value' does not exist in type 'TreeOptionProp |
| 27 | `src/views/system/mail/center/index.vue` | 184:61 | error TS2365 | Operator '+' cannot be applied to types 'string \| number' and 'number'. |
| 28 | `src/views/system/payroll/index.vue` | 84:20 | error TS2322 | Type 'string' is not assignable to type '"primary" \| "success" \| "warning" \| "info" \| "danger" \ |
| 29 | `src/views/system/role/index.vue` | 218:7 | error TS6133 | 'openDataPermissionForm' is declared but its value is never read. |
| 30 | `src/views/system/user/index.vue` | 298:7 | error TS6133 | 'handleDeptNodeClick' is declared but its value is never read. |
| 31 | `src/views/system/user/UserForm.vue` | 24:46 | error TS2322 | Type 'any[]' is not assignable to type 'never[]'. |

### 1.1 身份组合汇总（后续对账基准，共 24 组）

| # | 文件 | 错误码 | 出现次数 |
|---|---|---|---|
| 1 | `src/layout/components/UserInfo/src/UserInfo.vue` | error TS2339 | 1 |
| 2 | `src/layout/components/UserInfo/src/components/LockDialog.vue` | error TS2339 | 1 |
| 3 | `src/layout/components/UserInfo/src/components/LockPage.vue` | error TS2339 | 1 |
| 4 | `src/views/Login/components/LoginForm.vue` | error TS6133 | 1 |
| 5 | `src/views/ai/chat/index/components/message/ConversationOutline.vue` | error TS6133 | 1 |
| 6 | `src/views/ai/chat/index/components/message/MessageList.vue` | error TS6133 | 2 |
| 7 | `src/views/ai/knowledge/knowledge/index.vue` | error TS2339 | 3 |
| 8 | `src/views/ai/knowledge/knowledge/index.vue` | error TS2345 | 2 |
| 9 | `src/views/ai/knowledge/knowledge/index.vue` | error TS2551 | 1 |
| 10 | `src/views/erp/stock/stock/index.vue` | error TS2339 | 1 |
| 11 | `src/views/mes/home/HomeKpiCards.vue` | error TS2339 | 2 |
| 12 | `src/views/mes/home/index.vue` | error TS2339 | 1 |
| 13 | `src/views/mes/home/index.vue` | error TS2345 | 1 |
| 14 | `src/views/mes/qc/ipqc/index.vue` | error TS2322 | 1 |
| 15 | `src/views/mes/wm/returnsales/ReturnSalesForm.vue` | error TS2339 | 2 |
| 16 | `src/views/mes/wm/returnsales/ReturnSalesForm.vue` | error TS2353 | 1 |
| 17 | `src/views/oa/attendance/record/index.vue` | error TS2322 | 1 |
| 18 | `src/views/oa/attendance/record/index.vue` | error TS6133 | 2 |
| 19 | `src/views/system/mail/center/index.vue` | error TS2353 | 1 |
| 20 | `src/views/system/mail/center/index.vue` | error TS2365 | 1 |
| 21 | `src/views/system/payroll/index.vue` | error TS2322 | 1 |
| 22 | `src/views/system/role/index.vue` | error TS6133 | 1 |
| 23 | `src/views/system/user/UserForm.vue` | error TS2322 | 1 |
| 24 | `src/views/system/user/index.vue` | error TS6133 | 1 |

## 2. eslint 基线

- 扫描文件数：**1847**
- 有问题文件数：**8**
- 合计：**10 error / 3 warning**（共 13 条）
- 身份组合（文件 + 规则）去重后：**8** 组

| # | 文件 | 行 | 级别 | 规则 | 摘要 |
|---|---|---|---|---|---|
| 1 | `src/layout/components/AiFloatBall/index.vue` | 47 | error | `vue/html-self-closing` | Disallow self-closing on HTML elements (<div/>). |
| 2 | `src/layout/components/AiFloatBall/index.vue` | 51 | error | `vue/html-self-closing` | Disallow self-closing on HTML elements (<div/>). |
| 3 | `src/layout/components/AiFloatBall/index.vue` | 55 | error | `vue/html-self-closing` | Disallow self-closing on HTML elements (<div/>). |
| 4 | `src/types/auto-imports.d.ts` | 1 | warning | `null` | Unused eslint-disable directive (no problems were reported). |
| 5 | `src/views/ai/chat/index/components/conversation/ConversationList.vue` | 131 | error | `vue/html-self-closing` | Disallow self-closing on HTML elements (<span/>). |
| 6 | `src/views/ai/chat/index/components/message/ConversationOutline.vue` | 18 | error | `vue/html-self-closing` | Disallow self-closing on HTML elements (<span/>). |
| 7 | `src/views/ai/chat/index/components/message/ConversationOutline.vue` | 31 | error | `vue/html-self-closing` | Disallow self-closing on HTML elements (<span/>). |
| 8 | `src/views/ai/chat/index/components/message/MessageList.vue` | 31 | warning | `vue/v-on-event-hyphenation` | v-on event '@onConfirmed' must be hyphenated. |
| 9 | `src/views/erp/purchase/order/index.vue` | 80 | warning | `vue/first-attribute-linebreak` | Expected a linebreak before this attribute. |
| 10 | `src/views/mes/home/HomeKpiCards.vue` | 41 | error | `vue/html-self-closing` | Disallow self-closing on HTML elements (<i/>). |
| 11 | `src/views/mes/home/HomeKpiCards.vue` | 46 | error | `vue/html-self-closing` | Disallow self-closing on HTML elements (<span/>). |
| 12 | `src/views/mes/home/index.vue` | 18 | error | `vue/html-self-closing` | Disallow self-closing on HTML elements (<span/>). |
| 13 | `src/views/mes/home/index.vue` | 22 | error | `vue/html-self-closing` | Disallow self-closing on HTML elements (<span/>). |

### 2.1 身份组合汇总（后续对账基准，共 8 组）

| # | 文件 | 规则 | 出现次数 |
|---|---|---|---|
| 1 | `src/layout/components/AiFloatBall/index.vue` | `vue/html-self-closing` | 3 |
| 2 | `src/types/auto-imports.d.ts` | `null` | 1 |
| 3 | `src/views/ai/chat/index/components/conversation/ConversationList.vue` | `vue/html-self-closing` | 1 |
| 4 | `src/views/ai/chat/index/components/message/ConversationOutline.vue` | `vue/html-self-closing` | 2 |
| 5 | `src/views/ai/chat/index/components/message/MessageList.vue` | `vue/v-on-event-hyphenation` | 1 |
| 6 | `src/views/erp/purchase/order/index.vue` | `vue/first-attribute-linebreak` | 1 |
| 7 | `src/views/mes/home/HomeKpiCards.vue` | `vue/html-self-closing` | 2 |
| 8 | `src/views/mes/home/index.vue` | `vue/html-self-closing` | 2 |

## 3. 对账口径说明

- **tsc 身份** = `文件路径 | 错误码`。要求：本批任何一章结束后，该集合相对本基线**不得新增成员**；总数可以因修复而减少，但不得增加。
- **eslint 身份** = `文件路径 | 规则ID`。同上。
- 行号、列号不参与对账（代码变动必然位移），仅记录在明细表内备查。
- 所有既有报错（含本基线内的 31 条 tsc、10 error/3 warning）**不在本批修复范围**，禁止顺手修。