/**
 * AI 模型预置清单（精选清单、非全量）
 *
 * 核验日期：2026-12-02
 * 核验来源（阿里云百炼官方文档）：
 * - 文本生成：https://help.aliyun.com/zh/model-studio/models
 * - 向量：https://help.aliyun.com/zh/model-studio/embedding
 * - 重排：https://help.aliyun.com/zh/model-studio/rerank
 * DeepSeek 官方：https://api-docs.deepseek.com/quick_start/pricing
 *
 * 口径：
 * 1. value 只能是纯模型 ID；「（推荐）」仅属于展示 label，不写入标识。
 * 2. 仅收录核验时官方仍在供的 ID；清单是精选，不是全量，用户仍可手输任意标识。
 * 3. 阶段 0 核验：平台显示名来自后端字典 ai_platform，本文件不改平台标签；
 *    模型类型字典已存在「重排」。
 *
 * 相对初稿的核验处置：
 * - 删除（官方页面已不再列出）：qwen-max、qwen-plus、qwen-turbo、deepseek-v3、deepseek-r1、
 *   deepseek-chat、deepseek-reasoner。
 * - 保留：text-embedding-v3（官方向量页仍在列）。
 * - 增补（官方当前在供，替代已下线 ID）：qwen4-max、qwen3.7-plus、deepseek-v4-pro。
 * - AI-12 对齐：qwen3.8-flash 归 OpenAI 平台预置；通义聊天组不再列该 ID（多模态端点问题）。
 * - deepseek-flash 按口径只允许手输，不进入清单。
 */
import { AiModelTypeEnum, AiPlatformEnum } from '@/views/ai/utils/constants'

export interface AiModelPreset {
  /** 纯模型 ID（提交值） */
  value: string
  /** 展示文案，可带「（推荐）」后缀 */
  label: string
}

export const AI_MODEL_PRESETS: Record<string, Record<number, AiModelPreset[]>> = {
  [AiPlatformEnum.TONG_YI]: {
    [AiModelTypeEnum.CHAT]: [
      { value: 'qwen4-max', label: 'qwen4-max' },
      { value: 'qwen3.7-plus', label: 'qwen3.7-plus（推荐）' }
    ],
    [AiModelTypeEnum.EMBEDDING]: [
      { value: 'text-embedding-v4', label: 'text-embedding-v4（推荐）' },
      { value: 'text-embedding-v3', label: 'text-embedding-v3' }
    ],
    [AiModelTypeEnum.RERANK]: [
      { value: 'qwen3-rerank', label: 'qwen3-rerank（推荐）' },
      { value: 'gte-rerank-v2', label: 'gte-rerank-v2' }
    ]
  },
  [AiPlatformEnum.DEEP_SEEK]: {
    [AiModelTypeEnum.CHAT]: [{ value: 'deepseek-v4-pro', label: 'deepseek-v4-pro' }]
  },
  [AiPlatformEnum.OPENAI]: {
    [AiModelTypeEnum.CHAT]: [
      { value: 'deepseek-v4.1-flash', label: 'deepseek-v4.1-flash' },
      { value: 'qwen3.8-flash', label: 'qwen3.8-flash' }
    ]
  }
}

/** 按「平台 × 类型」取预置清单；无预置返回空数组（仍允许 allow-create 手输） */
export const getAiModelPresets = (platform?: string, type?: number): AiModelPreset[] => {
  if (!platform || type == null) {
    return []
  }
  return AI_MODEL_PRESETS[platform]?.[type] ?? []
}