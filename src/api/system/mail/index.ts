import request from '@/config/axios'

/** 平台定制：邮件中心 API */
export const MailApi = {
  // 发送邮件/公告
  sendMail: (data: any) => {
    return request.post({ url: '/system/mail/send', data })
  },
  // 保存草稿
  saveDraft: (data: any) => {
    return request.post({ url: '/system/mail/save-draft', data })
  },
  // 收件箱分页
  getInboxPage: (params: any) => {
    return request.get({ url: '/system/mail/inbox-page', params })
  },
  // 已发送分页（含已读回执统计）
  getSentPage: (params: any) => {
    return request.get({ url: '/system/mail/sent-page', params })
  },
  // 邮件详情
  getDetail: (id: number) => {
    return request.get({ url: '/system/mail/detail?id=' + id })
  },
  // 读取草稿
  getDraft: (id: number) => {
    return request.get({ url: '/system/mail/draft?id=' + id })
  },
  // 标记已读
  markRead: (id: number) => {
    return request.put({ url: '/system/mail/mark-read?id=' + id })
  },
  // 删除
  deleteMail: (id: number) => {
    return request.delete({ url: '/system/mail/delete?id=' + id })
  },
  // 未读汇总（铃铛徽标 + 悬浮提示轮询）
  // silentError：L131 —— 无权限或接口异常时静默失败，不弹权限/错误提示
  getUnreadSummary: () => {
    return request.get({ url: '/system/mail/unread-summary', silentError: true })
  }
}

/** 类型定义 */
export interface MailScope {
  userIds?: number[]
  deptIds?: number[]
  sendAll?: boolean
}
