# 前端批 · AI 模型配置完善（进度）

项目：E:\xm\tuopu-ui（main，baseline HEAD 5102c36）
开始：2026-12-02 11:5x
说明：仓库根目录无 `out/`，按提示词落盘到仓库根 `overnight-work/`。

## 阶段 0 · 核查（完成）

### 0.1 平台下拉标签来源
- 模型配置页 `src/views/ai/model/model/index.vue`、`ModelForm.vue`，API 密钥页 `apiKey/index.vue`、`ApiKeyForm.vue`：
  下拉与表格标签均使用 `DICT_TYPE.AI_PLATFORM`（`getStrDictOptions` / `dict-tag`），数据来自后端字典接口 `system/dict-data`（dictType=`ai_platform`）。
- 结论：**标签来自后端字典，不是前端本地常量；本批不做前端标签替换**。
- 验收时后端改名已落库（2026-12-02）：`TongYi => 阿里云百炼`，前端未改一字即自动生效（见 `docs/assets/ai-picker/api-key-platform.png`、`tongyi-chat.png`）。

### 0.2 「重排」模型类型
- 后端字典 `ai_model_type` 实测已包含：`1 聊天 / 2 图像 / 3 音频 / 4 视频 / 5 向量 / 6 重排`。
- 结论：**重排类型已存在，纳入预置清单**。

### 0.3 官方模型清单核验（2026-12-02）
来源：
- 文本生成：https://help.aliyun.com/zh/model-studio/models
- 向量：https://help.aliyun.com/zh/model-studio/embedding
- 重排：https://help.aliyun.com/zh/model-studio/rerank
- DeepSeek：https://api-docs.deepseek.com/quick_start/pricing

核验结果与处置：
| 初稿条目 | 官方核验 | 处置 |
|---|---|---|
| qwen-max / qwen-plus / qwen-turbo | 当前官方列表未列出（现列 qwen4-max / qwen3.7-plus / qwen3.8-flash） | **删除** |
| deepseek-v3 / deepseek-r1 | 百炼当前 DeepSeek 页列 v4.1 系列，未列 v3/r1 | **删除** |
| text-embedding-v3 | 官方向量页仍在列 | **保留** |
| text-embedding-v4 | 官方向量页在列 | **保留（推荐）** |
| gte-rerank-v2 | 官方重排页在列 | **保留** |
| qwen3-rerank | 官方重排页在列 | **保留（推荐）** |
| deepseek-chat / deepseek-reasoner | DeepSeek 官方当前未列 | **删除** |
| deepseek-flash | DeepSeek 官方当前在供，但按提示词口径只允许手输 | **不进入清单** |
| 官方当前在供（增补） | qwen4-max、qwen3.7-plus（推荐）、qwen3.8-flash、deepseek-v4-pro | **加入清单** |

最终预置（精选、非全量）：
- TongYi × 聊天：qwen4-max、qwen3.7-plus（推荐）、qwen3.8-flash
- TongYi × 向量：text-embedding-v4（推荐）、text-embedding-v3
- TongYi × 重排：qwen3-rerank（推荐）、gte-rerank-v2
- DeepSeek × 聊天：deepseek-v4-pro
- 其他平台/类型：无预置（允许手输）

## 阶段 1 · 改动（完成）

- 新增 `src/views/ai/model/model/modelPresets.ts`：单一预置常量 + `getAiModelPresets(platform,type)`；value 纯模型 ID，label 可带「（推荐）」；注释含核验日期与来源。
- `src/views/ai/model/model/ModelForm.vue`：
  - 「模型标识」由 `el-input` 改为 `el-select`（`filterable` + `allow-create` + `clearable`，未开 default-first-option）；
  - 选项按「平台 × 类型」取预置；编辑既有模型时若当前 ID 不在清单，自动补同名选项保证回显；
  - 切换平台或模型类型时清空模型标识；
  - 模型标识校验触发方式改 `change`。
- 未改平台 value、未改其他页面、未新增权限/菜单/Dict。
