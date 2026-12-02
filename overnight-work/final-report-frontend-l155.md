# L155-b · API 密钥编辑框眼睛显隐（最终报告）

- 项目：E:\xm\tuopu-ui（main）
- 状态：**完成**
- 后端：48082 已重启到含 `9ff35bc4` 的新 jar；本批未重启/未修改后端，未触碰租户 100。
- 测试数据：API 密钥假行 id=`9`，名称 `TEST-L155`；最终假值 `sk-l155-fake-changed-456`。

## 一、改动

| 文件 | 内容 |
|---|---|
| `src/api/ai/model/apiKey/index.ts` | 新增 `getApiKeyPlaintext(id): Promise<string>`，GET `/ai/api-key/get-plaintext?id=` |
| `src/views/ai/model/apiKey/ApiKeyForm.vue` | 密钥框后缀 View/Hide 眼睛；编辑态 maskValue/revealedValue；按需拉明文、回落掩码、改动保留；防覆盖提交；关闭/重置清理；新增态仅切 text/password |

提交口径：
- 编辑态值 === `maskValue` 或 === 未改动的 `revealedValue` → 提交 `maskValue`。
- 只有用户实际改动后的内容才作为新密钥提交。
- 新增态不调明文接口，只切换输入框类型。
- 弹窗关闭/重置清空本地密钥状态。

## 二、五项验证结论

### ① 编辑假行：掩码 → 明文 → 掩码（通过）

- 打开 id=9：显示掩码 `sk-l****c123`，闭眼。
- 点眼睛：真实请求 `GET /ai/api-key/get-plaintext?id=9`，HTTP 200 / code=0，框内显示 `sk-l155-fake-abc123`，图标睁眼。
- 再点眼睛：恢复 `sk-l****c123`，图标闭眼。

### ② 明文改动后收起保留、保存提交新值（通过）

- 在明文 `sk-l155-fake-abc123` 基础上改为 `sk-l155-fake-changed-456`，点眼睛收起：输入框仍为 `sk-l155-fake-changed-456`，仅图标变闭眼，改动未丢失。
- 点确定：update 请求体 `apiKey` 为 `sk-l155-fake-changed-456`；保存后 `get-plaintext` 回查为 `sk-l155-fake-changed-456`，新值已落库。
- 额外防覆盖复验：重新打开（掩码 `sk-l****-456`）→ 点眼睛看明文 → 不改动直接保存，update 请求体 `apiKey` 为 `sk-l****-456`；回查明文仍为 `sk-l155-fake-changed-456`，未被查看动作覆盖。

### ③ 非超管点眼睛：403 全局提示（通过）

- 非超管测试账号 `zhangwei`（sale_staff）登录成功；其权限菜单不含 AI 大模型，无法正常进入 API 密钥页，故采用“管理员已打开编辑弹窗 + 仅将请求身份换成 zhangwei token”的方式验证眼睛请求：
  - `get-plaintext` 返回 `{"code":403,"msg":"没有该操作权限"}`；
  - 页面全局 `ElNotification` 显示「没有该操作权限」；
  - 输入框保持掩码、图标保持闭眼，未吞错、未假装成功。
- 验证后已恢复管理员 token；未修改任何账号密码、角色或菜单。

### ④ 响应头与明文留存（通过）

- 实际 XHR 响应头：`Cache-Control: no-store`（另有 `Pragma: no-cache`）。
- 点眼睛显示明文后扫描：
  - `localStorage` / `sessionStorage` / `cookie` 均无 `sk-l155-fake` 子串；
  - console 钩子（log/info/warn/error/debug）无明文输出；
  - 资源 URL 中无明文。
- 关闭后再新增，`maskValue=""`、`revealedValue=""`、`visible=false`、输入 type=password，本地状态已清。

### ⑤ 新增模式显隐（原已验，复核通过）

- 输入假串后：`password → text → password`；`get-plaintext` 请求计数 0。

## 三、证据截图（`docs/assets/l155/`）

| 文件 | 内容 |
|---|---|
| `new-mode.png` | 新增态掩码（闭眼） |
| `new-mode-shown.png` | 新增态明文（睁眼，仅假串） |
| `edit-mask.png` | 编辑假行初始掩码 |
| `edit-revealed.png` | 编辑态显示假串明文 |
| `edit-restored.png` | 再点眼睛恢复掩码 |
| `edit-modified-collapsed.png` | 改动明文后收起，值保留 |
| `nonadmin-403.png` | 非超管 token 请求 403 + 全局「没有该操作权限」 |

## 四、门禁

| 项目 | 基线 | 本批 |
|---|---|---|
| vue-tsc | 21 条 / 16 组 | **21 条 / 16 组**（无新增） |
| eslint 全量 | 5 文件 / 6 error / 2 warning | **5 文件 / 6 error / 2 warning** |
| eslint 改动文件 | — | **0 error / 0 warning** |

## 五、提交与状态

- 代码/截图 commit：`bca8bf9 feat(ai): API 密钥编辑支持受控明文查看与防覆盖提交`
- 本报告随后提交；推送后回报最终 HEAD。
- 测试假行 id=9（TEST-L155）保留在租户 1，值已更新为 `sk-l155-fake-changed-456`，仅供复核。