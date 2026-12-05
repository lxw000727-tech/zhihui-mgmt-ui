import request from '@/config/axios'
import { fetchEventSource } from '@microsoft/fetch-event-source'
import { getAccessToken } from '@/utils/auth'
import { config } from '@/config/axios/config'

// 聊天VO
export interface ChatMessageVO {
  /** ISSUE-109：知识库检索不完整（部分引擎临时不可用），前端必须显式提示 */
  knowledgeIncomplete?: boolean
  id: number // 编号
  conversationId: number // 对话编号
  type: string // 消息类型
  userId: string // 用户编号
  roleId: string // 角色编号
  model: number // 模型标志
  modelId: number // 模型编号
  content: string // 聊天内容
  reasoningContent?: string // 推理内容
  attachmentUrls?: string[] // 附件 URL 数组
  tokens: number // 消耗 Token 数量
  segmentIds?: number[] // 段落编号
  segments?: {
    id: number // 段落编号
    content: string // 段落内容
    documentId: number // 文档编号
    documentName: string // 文档名称
  }[]
  webSearchPages?: {
    name: string // 名称
    icon: string // 图标
    title: string // 标题
    url: string // URL
    snippet: string // 内容的简短描述
    summary: string // 内容的文本摘要
  }[]
  // 交互卡片（方案 A）
  card?: {
    cardType: string // 卡片类型
    title: string // 标题
    description: string // 说明
    status: string // 状态 PENDING / CONFIRMED / CANCELED
    fields: {
      key: string // 字段键
      label: string // 标签
      value: string // 值
      type: string // text / select / password
      required?: boolean // 必填
      editable?: boolean // 可编辑
      options?: { label: string; value: string }[] // 下拉选项
      placeholder?: string // 占位
      tip?: string // 说明
    }[]
  }
  createTime: Date // 创建时间
  roleAvatar: string // 角色头像
  userAvatar: string // 用户头像
}

// AI chat 聊天
export const ChatMessageApi = {
  // 消息列表
  getChatMessageListByConversationId: async (conversationId: number | null) => {
    return await request.get({
      url: `/ai/chat/message/list-by-conversation-id?conversationId=${conversationId}`
    })
  },

  // 搜索我的消息（按内容模糊匹配，用于搜索历史记录）
  searchMyChatMessages: async (keyword: string, limit = 100) => {
    return await request.get({
      url: `/ai/chat/message/search-my?keyword=${encodeURIComponent(keyword)}&limit=${limit}`
    })
  },

  // 发送 Stream 消息
  // 为什么不用 axios 呢？因为它不支持 SSE 调用
  sendChatMessageStream: async (
    conversationId: number,
    content: string,
    ctrl,
    enableContext: boolean,
    enableWebSearch: boolean,
    onMessage,
    onError,
    onClose,
    attachmentUrls?: string[]
  ) => {
    const token = getAccessToken()
    return fetchEventSource(`${config.base_url}/ai/chat/message/send-stream`, {
      method: 'post',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      openWhenHidden: true,
      body: JSON.stringify({
        conversationId,
        content,
        useContext: enableContext,
        useSearch: enableWebSearch,
        attachmentUrls: attachmentUrls || []
      }),
      onmessage: onMessage,
      onerror: onError,
      onclose: onClose,
      signal: ctrl.signal
    })
  },

  // 确认聊天卡片（新增用户等）
  confirmCard: async (messageId: number, fieldValues: Record<string, string>) => {
    return await request.post({
      url: `/ai/chat/message/confirm-card`,
      data: { messageId, fieldValues }
    })
  },
  // 删除消息
  deleteChatMessage: async (id: string) => {
    return await request.delete({ url: `/ai/chat/message/delete?id=${id}` })
  },

  // 删除指定对话的消息
  deleteByConversationId: async (conversationId: number) => {
    return await request.delete({
      url: `/ai/chat/message/delete-by-conversation-id?conversationId=${conversationId}`
    })
  },

  // 获得消息分页
  getChatMessagePage: async (params: any) => {
    return await request.get({ url: '/ai/chat/message/page', params })
  },

  // 管理员删除消息
  deleteChatMessageByAdmin: async (id: number) => {
    return await request.delete({ url: `/ai/chat/message/delete-by-admin?id=${id}` })
  }
}
