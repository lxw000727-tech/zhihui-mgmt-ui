# 前端批 · AI 模型配置完善（最终报告）

- 仓库：E:\xm\tuopu-ui（main）
- 基线 HEAD：`5102c36`
- 完成日期：2026-12-02
- 范围：仅前端；未改后端、未动 E:\xm\yudao-ui-admin-vue3、未使用 start-frontend.bat。
- 落盘说明：仓库根目录无 `out/`，进度与报告按提示词兜底放在仓库根 `overnight-work/`。

## 一、阶段 0 结论

### 1. 平台下拉标签来源：后端字典（前端不改标签）

| 页面 | 标签用法 | 数据源 |
|---|---|---|
| 模型配置列表/表单 | `dict-tag`、`getStrDictOptions(DICT_TYPE.AI_PLATFORM)` | 后端字典接口，dictType=`ai_platform` |
| API 密钥列表/表单 | `dict-tag`、`getStrDictOptions(DICT_TYPE.AI_PLATFORM)` | 同上 |

结论：平台显示名来自后端字典，不是前端常量。因此**未在 frontend 改任何平台文案**。验收时后端改名批已落库，`TongYi` 的显示名已在接口返回「阿里云百炼」，前端自动跟随，平台 value 仍为 `TongYi`，未动一个字符。

### 2. 「重排」模型类型：存在，已纳入

后端字典 `ai_model_type` 实测：`1 聊天 / 2 图像 / 3 音频 / 4 视频 / 5 向量 / 6 重排`。预置清单已覆盖 `6 重排`。

### 3. 官方清单核验与初稿处置

核验日期 2026-12-02，来源：

- 文本生成：https://help.aliyun.com/zh/model-studio/models
- 向量：https://help.aliyun.com/zh/model-studio/embedding
- 重排：https://help.aliyun.com/zh/model-studio/rerank
- DeepSeek：https://api-docs.deepseek.com/quick_start/pricing

按「查不到的模型 ID 绝不写进清单」口径处置：

| 初稿条目 | 核验结果 | 处置 |
|---|---|---|
| qwen-max / qwen-plus / qwen-turbo | 官方当前文本生成页未列出（现列 qwen4-max / qwen3.7-plus / qwen3.8-flash） | **删除** |
| deepseek-v3 / deepseek-r1 | 百炼页当前列 v4 系列，未列 v3/r1 | **删除** |
| deepseek-chat / deepseek-reasoner | DeepSeek 官方当前未列出 | **删除** |
| text-embedding-v3 | 官方向量页仍在列 | 保留 |
| text-embedding-v4 | 官方向量页在列 | 保留（推荐） |
| gte-rerank-v2 | 官方重排页在列 | 保留 |
| qwen3-rerank | 官方重排页在列 | 保留（推荐） |
| deepseek-flash | 官方在供，但提示词口径为「仅手输、不入清单」 | 不进入清单，仍可手输 |
| 官方当前在供、初稿未列 | qwen4-max、qwen3.7-plus、qwen3.8-flash、deepseek-v4-pro | 增补 |

最终预置（精选清单、非全量；value 均为纯模型 ID）：

- 阿里云百炼（TongYi）× 聊天：`qwen4-max`、`qwen3.7-plus`（推荐）、`qwen3.8-flash`
- 阿里云百炼（TongYi）× 向量：`text-embedding-v4`（推荐）、`text-embedding-v3`
- 阿里云百炼（TongYi）× 重排：`qwen3-rerank`（推荐）、`gte-rerank-v2`
- DeepSeek × 聊天：`deepseek-v4-pro`
- 其他平台/类型：无预置，下拉为空但可手输任意标识

## 二、改动文件

| 文件 | 改动 |
|---|---|
| `src/views/ai/model/model/modelPresets.ts`（新增） | 单一预置常量 `AI_MODEL_PRESETS` + `getAiModelPresets(platform, type)`；注释含核验日期/来源及删除条目原因 |
| `src/views/ai/model/model/ModelForm.vue` | 「模型标识」改为 `el-select`（`filterable` + `allow-create` + `clearable`，未开 default-first-option）；按平台×类型取选项；编辑回显兜底；平台/类型切换清空标识；校验触发改 `change` |
| `docs/assets/ai-picker/*.png`（新增 7 张） | 验收截图 |
| `overnight-work/progress-frontend-ai-picker.md` | 过程记录 |
| `overnight-work/final-report-frontend-ai-picker.md` | 本报告 |

行为细节：

- 选项 `value` 只存纯模型 ID（如 `qwen3.7-plus`），「（推荐）」只在 `label`，提交值不带后缀。
- 编辑既有模型时，若当前标识不在预置中（如 `deepseek-flash`），`modelOptions` 自动补一个同名选项，保证正常回显、不被清空、不被迫改值。
- 平台或模型类型变更即清空 `formData.model`；模型类型在编辑态仍保持原 `disabled`，未放开。
- 未改平台 value、未改 API 密钥页、未改 AI 对话/知识库的模型选择控件、未新增字典/权限/菜单。
- 平台标签无需前端改动：后端字典改名后页面自动显示「阿里云百炼」。

## 三、基线对账（无新增）

| 项目 | 基线 | 本批完成 |
|---|---|---|
| vue-tsc | 21 errors / 16 files | **21 errors / 16 files**（无新增） |
| eslint 全量 | 5 files / 6 errors / 2 warnings | **5 files / 6 errors / 2 warnings**（无新增） |
| eslint 自研新增文件 | 0 | **0**（`modelPresets.ts`、`ModelForm.vue` 均干净） |

eslint 存量分布（未变化）：AiFloatBall 3 errors、ConversationList 1、ConversationOutline 2、MessageList 1 warning、auto-imports.d.ts 1 warning。

## 四、验收截图

目录：`docs/assets/ai-picker/`

1. `api-key-platform.png` — API 密钥页平台下拉，显示「阿里云百炼」，列表标签同步。
2. `tongyi-chat.png` — 新增模型：阿里云百炼 × 聊天，选项 `qwen4-max / qwen3.7-plus（推荐）/ qwen3.8-flash`。
3. `tongyi-embedding.png` — 阿里云百炼 × 向量，选项 `text-embedding-v4（推荐）/ text-embedding-v3`。
4. `deepseek-chat.png` — DeepSeek × 聊天，选项 `deepseek-v4-pro`。
5. `platform-switch-cleared.png` — 切到 DeepSeek 后模型标识为空（清空生效）。
6. `edit-text-embedding-v3.png` — 编辑真实存量模型（id=3，百炼向量），`text-embedding-v3` 正常回显。
7. `edit-deepseek-flash.png` — 编辑态 `deepseek-flash` 正常回显（见下方说明）。

补充说明：

- 截图 5 中「模型标识不能为空」红字，是程序化切换平台触发 `change` 校验后的提示，不是功能异常；恰好作为「已清空」的旁证。
- 当前库中无持久化的 `deepseek-flash` 模型行（只有 id=3 的向量模型），截图 7 采用表单级注入编辑态验证回显逻辑；兜底选项分支同时覆盖「不在清单的既有值」。
- DeepSeek × 聊天清单仅有 `deepseek-v4-pro`，原因是核验时官方页面未列 `deepseek-chat / deepseek-reasoner`，按「宁可删不要编」处理，未虚构条目。

## 五、结论

阶段 0 两项结论均已落地：平台标签由后端字典统一（前端零改动即显示阿里云百炼）、重排类型已纳入预置。阶段 1 完成模型标识预置下拉与联动清空/回显，值域仍为纯模型 ID，手输能力保留；基线无新增。