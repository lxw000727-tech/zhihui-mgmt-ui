/**
 * 路由路径常量（B3 路径常量集中化 · 单一来源）
 *
 * 口径（本轮）：
 * 1. 全站所有「字面量 path 跳转」一律引用本模块；本模块之外禁止再出现路由字面量
 *    （静态校验：node scripts/check-route-paths.mjs）。
 * 2. 本轮**只集中化、不改值**：每个常量的值 = 改前的旧 fullPath，行为零变化。
 * 3. 「目标 fullPath」列按 01 菜单迁移映射表推导，记在注释里供导航迁移实施期一次性改值；
 *    新建节点的 path 以实施时分配为准（01 §3）。
 *
 * 注意：按路由 name 的跳转（name: 'XxxCreate' 等）不在此模块范围，不受路径迁移影响。
 */

export const ROUTE_PATH = {
  /** 首页（remaining.ts 根路由 '/' 的 redirect）。目标：工作台 `/workbench`（01 §3 新建） */
  HOME: '/workbench/home',
  /** 工作台根（Home 快捷入口「首页」）。目标：`/workbench` */
  ROOT: '/workbench/home',
  /** 登录页。目标：不变 */
  LOGIN: '/login',
  /** 社交登录页。目标：不变 */
  SOCIAL_LOGIN: '/social-login',
  /** 授权回调页。目标：不变 */
  AUTH_REDIRECT: '/auth-redirect',
  /** 账号绑定页。目标：不变 */
  BIND: '/bind',
  /** 注册页。目标：不变 */
  REGISTER: '/register',
  /** Gitee 登录回调（白名单）。目标：不变 */
  OAUTH_LOGIN_GITEE: '/oauthLogin/gitee',
  /** PMS 知识库分享页（白名单）。目标：不变 */
  PMS_KB_DOCUMENT_SHARE: '/pms/kb/document/share',
  /** 框架标签页刷新中转前缀（框架机制，不迁移）。目标：不变 */
  REDIRECT: '/redirect',
  /** 个人中心（系统固定路由）。目标：不变 */
  USER_PROFILE: '/user/profile',
  /** 邮件中心（菜单 13488，隐藏）。目标：协同办公 › 公告消息 › 邮件中心 `/office/message/mail-center`；C7 裁定不翻值（侧栏邮件中心走静态路由 /mail-center，与本常量无关） */
  MAIL_CENTER: '/mail-center',
  /** BPM 流程表单管理。目标：协同办公 › 流程中心（路径以实施为准） */
  BPM_MANAGER_FORM: '/office/bpm/manager',
  /** 代码生成（基础设施）。目标：系统管理（路径以实施为准） */
  INFRA_CODEGEN: '/infra/codegen',
  /** MES 过程检验（IPQC）。目标：质量管理 › 检验作业 › 过程检验 `/quality/inspection/ipqc`（库内 1142） */
  MES_QC_IPQC: '/quality/inspection/ipqc',
  /** B2 组件演示页（仅 DEV 注册）。目标：不变 */
  DEMO_COMPONENTS: '/__demo/components',
  /**
   * B4 退款页临时静态路由（仅 DEV 注册，用于开发期自验）。
   * ⚠ C 期由菜单脚本注册 erp/sale/refund/index 后，本常量与临时路由一并移除。
   */
  DEV_SALE_REFUND: '/__dev/sale-refund',

  // ---- Home 快捷入口（views/Home/Index.vue）----
  /** 商城中心。目标：上游默认模块，本期不迁移 */
  MALL_HOME: '/mall/home',
  /** AI 大模型。目标：AI 为独立特色模块，不进十域树（路径以实施为准） */
  AI_CHAT: '/ai/chat',
  /** ERP 首页（菜单 736）。目标：工作台 `/workbench`（裁定 ⑮：用 736，1347 停用） */
  ERP_HOME: '/workbench/home',
  /** CRM 待办。目标：上游默认模块，本期不迁移 */
  CRM_BACKLOG: '/crm/backlog',
  /** IoT 首页。目标：上游默认模块，本期不迁移 */
  IOT_HOME: '/iot/home'
} as const

export type RoutePathKey = keyof typeof ROUTE_PATH
export type RoutePath = (typeof ROUTE_PATH)[RoutePathKey]
