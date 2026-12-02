# L154 · AI 模型表单数字字段下限与步进（最终报告）

- 项目：E:\xm\tuopu-ui（main）
- 改动文件：`src/views/ai/model/model/ModelForm.vue`
- 代码 commit：`866c497 fix(ai): 模型表单数字字段下限与温度步进`
- 后端：未重启、未改后端/数据库；48082 保持用户手动运行。

## 一、改动

| 字段 | 改动 |
|---|---|
| 模型排序 | `el-input-number` 增加 `:min="1"`；新增表单初始值 `sort: 1`（`formData` 与 `resetForm` 两处） |
| 温度参数 | 保留 `:min="0" :max="2" :precision="2"`，新增 `:step="0.05"` |
| 回复数 Token 数 | `:min` 0 → 1 |
| 上下文数量 | `:min` 0 → 1 |

未改字段名、提交结构、其他表单项、页面逻辑与样式。编辑既有行时由详情接口覆盖为库内原值，不强制改写。

## 二、验证

### 新增态（model-form-create.png）

- 打开「新增」：模型排序默认显示 **1**。
- 在排序为 1 时点击减号：仍为 **1**，不会降到 1 以下（`formData.sort=1`，输入框 `1`）。
- 将温度设为 **0.70**，用真实鼠标事件点击一次加号：变为 **0.75**，`formData.temperature=0.75`，步进 0.05 生效。
- 回复数 Token 数、上下文数量已设 `min=1`（源码核对；未动其余属性）。

### 编辑既有行（model-form-edit.png）

- 编辑模型 id=4「DeepSeek V4.1 Flash」：平台阿里云百炼、类型聊天（禁用）、API 秘钥、模型名、模型标识 `deepseek-v4.1-flash`、排序 `1`、温度 `0.70`、Token `4096`、上下文 `20` 均正常回显。
- 点击确定保存，接口 `PUT /admin-api/ai/model/update` 返回 **HTTP 200 / `{"code":0,"msg":"","data":true}`**，页面提示「修改成功」；表单无校验误报，弹窗正常关闭。

## 三、门禁

| 项目 | 基线 | 本批 |
|---|---|---|
| vue-tsc | 21 条 / 16 组 | **21 条 / 16 组**（无新增，ModelForm 无报错） |
| eslint 全量 | 5 文件 / 6 error / 2 warning | **5 文件 / 6 error / 2 warning** |
| eslint 改动文件 | — | **0 error / 0 warning** |

## 四、状态

- 提交：`866c497`（代码 + 截图）；本报告随后提交。
- 最终 HEAD：本报告提交后即为最新 HEAD（推送后回报）。
- `git status` 干净；dev:80 冒烟 200；48082 未重启。
- 截图：`docs/assets/l154/model-form-create.png`、`docs/assets/l154/model-form-edit.png`。

## 五、说明

- 温度加减按钮使用 Element Plus 的 `mousedown` 事件触发；自动化验证按真实鼠标事件派发，非仅改表单模型值。
- 本轮未点击排序加号/其余字段按钮，避免无意义数据写入；未修改任何账号密码，未删业务数据，未触碰租户 100。