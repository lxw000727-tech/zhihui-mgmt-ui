import type { RouteRecordNormalized, RouteRecordRaw } from 'vue-router'
import router from '@/router'
import { ROUTE_PATH } from '@/router/pathConstants'
import { isRelogin } from '@/config/axios/service'
import { usePermissionStoreWithOut } from '@/store/modules/permission'
import { useUserStoreWithOut } from '@/store/modules/user'
import { isUrl } from '@/utils/is'
import { parseRouteLocation } from '@/utils/routeParams'

/**
 * L124 登录安全落地
 *
 * 背景：登录跳转、守卫兜底、404 页「返回首页」都指向全局 HOME 常量 `/workbench/home`，
 * 而该路由只存在于持有「工作台」菜单的角色（admin、租户 100 超管）路由表中；
 * 业务账号登录后落地 404，404 页按钮又指回 HOME 形成自环。
 * 根源是角色菜单授权差异，不是路由代码损坏 —— 因此只做跳转兜底，
 * 不给任何角色补授菜单、不改后端。
 */

/** 错误页（404/403/500 及动态 catch-all）不能作为落地目标 */
const NON_LANDING_ROUTE_NAMES = new Set<string>(['404Page', 'NoFound', 'NoAccess', 'Error'])

/** 登录类白名单页不能作为登录后的落地目标（否则与守卫互相重定向） */
const AUTH_PATHS = new Set<string>([
  ROUTE_PATH.LOGIN,
  ROUTE_PATH.SOCIAL_LOGIN,
  ROUTE_PATH.AUTH_REDIRECT,
  ROUTE_PATH.BIND,
  ROUTE_PATH.REGISTER
])

/** vue-router 的 catch-all 记录形如 `/:path(.*)*` 或 `/:pathMatch(.*)*` */
const isCatchAllRecord = (record: RouteRecordNormalized): boolean =>
  /^\/:(path|pathMatch)\(/.test(record.path)

/** 站内路径：以单个 `/` 开头，排除协议相对地址 `//host`、反斜杠变体与完整 URL（防开放重定向） */
const isInternalPath = (path: string): boolean =>
  path.startsWith('/') && !path.startsWith('//') && !path.includes('\\') && !isUrl(path)

const collectRouteNames = (routes: AppRouteRecordRaw[], names = new Set<string>()): Set<string> => {
  routes.forEach((route) => {
    if (typeof route.name === 'string' && route.name) {
      names.add(route.name)
    }
    if (route.children?.length) {
      collectRouteNames(route.children, names)
    }
  })
  return names
}

const resolveLeaf = (fullPath: string): RouteRecordNormalized | undefined => {
  try {
    const resolved = router.resolve(fullPath)
    return resolved.matched[resolved.matched.length - 1]
  } catch {
    return undefined
  }
}

/** 一次导航是否落在「找不到页面」：未匹配、命中 catch-all、或命中 404/403/500 页 */
export const isNotFoundRoute = (matched: RouteRecordNormalized[]): boolean => {
  const leaf = matched[matched.length - 1]
  if (!leaf || isCatchAllRecord(leaf)) {
    return true
  }
  return NON_LANDING_ROUTE_NAMES.has(typeof leaf.name === 'string' ? leaf.name : '')
}

/**
 * 该路径当前是否可作为落地目标：
 * 站内 + 能解析到具体记录 + 不是 catch-all + 不是错误页/登录页 + 记录属于当前用户权限过滤后的路由表。
 */
const isLandingCandidate = (fullPath: string, userRouteNames: Set<string>): boolean => {
  if (!isInternalPath(fullPath)) {
    return false
  }
  const leaf = resolveLeaf(fullPath)
  if (!leaf || isCatchAllRecord(leaf)) {
    return false
  }
  const name = typeof leaf.name === 'string' ? leaf.name : ''
  if (NON_LANDING_ROUTE_NAMES.has(name) || AUTH_PATHS.has(leaf.path)) {
    return false
  }
  // 路由器里可能残留上一账号的动态路由，必须以当前用户的路由表为准
  return !!name && userRouteNames.has(name)
}

const joinRoutePath = (base: string, path: string): string => {
  if (path.startsWith('/')) {
    return path
  }
  const joined = `${base}/${path}`.replace(/\/{2,}/g, '/')
  return joined.length > 1 ? joined.replace(/\/$/, '') : joined
}

/**
 * 按树序收集「可达菜单」叶子路径：
 * 排除隐藏、外链、无组件、带 redirect 的父级项、非叶子父级。
 */
const collectMenuPaths = (
  routes: AppRouteRecordRaw[],
  base = '',
  result: string[] = []
): string[] => {
  routes.forEach((route) => {
    const path = route.path || ''
    if (isUrl(path)) {
      return
    }
    const fullPath = joinRoutePath(base, path)
    const isLeaf = !route.children?.length
    const isReachableMenu =
      isLeaf && !!route.component && route.redirect === undefined && !route.meta?.hidden
    if (isReachableMenu) {
      result.push(fullPath)
    }
    if (route.children?.length) {
      collectMenuPaths(route.children, fullPath, result)
    }
  })
  return result
}

export interface SafeHomeOptions {
  /** 登录 redirect 参数（候选 1） */
  redirect?: string | null
  /** 原目标路由（候选 2） */
  target?: string | null
  /** 当前路径：任何与之相同的候选一律跳过，防止原地打转 */
  currentPath?: string | null
}

/**
 * 统一安全落地路径。候选顺序：
 * redirect 参数 → 原目标路由 → 静态 /index → 首个可达菜单 → null
 * 必须在用户信息与动态路由加载完成后调用（见 ensureDynamicRoutes）。
 */
export const getSafeHomePath = (options: SafeHomeOptions = {}): string | null => {
  const permissionStore = usePermissionStoreWithOut()
  const userRouteNames = collectRouteNames(permissionStore.getRouters)
  const currentPath = options.currentPath ?? ''
  const candidates: (string | null | undefined)[] = [
    options.redirect,
    options.target,
    ROUTE_PATH.INDEX,
    ...collectMenuPaths(permissionStore.getRouters)
  ]
  for (const candidate of candidates) {
    if (!candidate) {
      continue
    }
    const pathOnly = parseRouteLocation(candidate).path || candidate
    if (pathOnly === currentPath) {
      continue
    }
    if (isLandingCandidate(candidate, userRouteNames)) {
      return candidate
    }
  }
  return null
}

const registerDynamicRoutes = (): void => {
  const permissionStore = usePermissionStoreWithOut()
  const addedNames: string[] = []
  permissionStore.getAddRouters.forEach((route) => {
    try {
      router.addRoute(route as unknown as RouteRecordRaw) // 动态添加可访问路由表
      collectRouteNames([route]).forEach((name) => addedNames.push(name))
    } catch (e) {
      // 单条路由非法时只跳过该条，不允许毒死整个动态路由注册（否则所有菜单都会 404）
      console.error('[permission] 动态路由注册失败，已跳过:', route?.path, e)
    }
  })
  permissionStore.setAddedRouteNames(addedNames)
}

/**
 * 确保用户信息与当前用户的动态路由已加载并注册（幂等）。
 * 路由守卫与登录成功跳转共用，保证不会在路由表未就绪时做落地判定。
 * 返回本次调用是否新注册了动态路由（守卫据此判断 to 是否需要重新解析）。
 */
export const ensureDynamicRoutes = async (): Promise<boolean> => {
  const userStore = useUserStoreWithOut()
  const permissionStore = usePermissionStoreWithOut()
  if (!userStore.getIsSetUser) {
    isRelogin.show = true
    try {
      await userStore.setUserInfoAction()
    } finally {
      isRelogin.show = false
    }
  }
  if (permissionStore.getAddRouters.length === 0) {
    await permissionStore.generateRoutes()
    registerDynamicRoutes()
    return true
  }
  return false
}
