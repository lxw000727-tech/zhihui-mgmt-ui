import router from './router'
import type { NavigationGuardNext } from 'vue-router'
import { isRelogin } from '@/config/axios/service'
import { getAccessToken, removeToken } from '@/utils/auth'
import { deleteUserCache } from '@/hooks/web/useCache'
import { useTitle } from '@/hooks/web/useTitle'
import { useNProgress } from '@/hooks/web/useNProgress'
import { usePageLoading } from '@/hooks/web/usePageLoading'
import { useDictStoreWithOut } from '@/store/modules/dict'
import { parseRouteLocation } from '@/utils/routeParams'
import { ROUTE_PATH } from '@/router/pathConstants'
import { ensureDynamicRoutes, getSafeHomePath, isNotFoundRoute } from '@/router/safeHome'

const { start, done } = useNProgress()

const { loadStart, loadDone } = usePageLoading()

// 路由不重定向白名单
const whiteList = [
  ROUTE_PATH.LOGIN,
  ROUTE_PATH.SOCIAL_LOGIN,
  ROUTE_PATH.AUTH_REDIRECT,
  ROUTE_PATH.BIND,
  ROUTE_PATH.REGISTER,
  ROUTE_PATH.OAUTH_LOGIN_GITEE,
  ROUTE_PATH.PMS_KB_DOCUMENT_SHARE,
  // B2 组件演示页：仅 DEV 加入白名单（无需登录即可独立渲染验收）
  ...(import.meta.env.DEV ? [ROUTE_PATH.DEMO_COMPONENTS] : [])
]

// 读取登录页携带的 redirect 参数（仅接受字符串）
const getRedirectParam = (from: { query: Record<string, unknown> }): string | undefined => {
  const redirect = from.query.redirect
  return typeof redirect === 'string' ? redirect : undefined
}

// 有安全落地页则改道（保留参数），否则放行到原目标（维持 404 现状，不做任何跳转以防死循环）
const nextToSafeHome = (safePath: string | null, next: NavigationGuardNext): void => {
  if (safePath) {
    next({ ...parseRouteLocation(safePath), replace: true })
  } else {
    next()
  }
}

// 路由加载前
router.beforeEach(async (to, from, next) => {
  start()
  loadStart()
  try {
    if (getAccessToken()) {
      const dictStore = useDictStoreWithOut()
      // 异步加载字典
      // 另外，间接 issue：https://gitee.com/yudaocode/yudao-ui-admin-vue3/issues/ID9FLI
      if (!dictStore.getIsSetDict) {
        dictStore.setDictMap().then()
      }
      // L124：先确保用户信息与当前用户的动态路由就绪，再做任何落地判定
      const justLoaded = await ensureDynamicRoutes()
      if (to.path === ROUTE_PATH.LOGIN) {
        // 已登录访问登录页：按安全落地顺序送走（admin/超管仍落工作台，业务账号落静态首页）
        nextToSafeHome(
          getSafeHomePath({
            redirect: getRedirectParam(from),
            target: ROUTE_PATH.HOME,
            currentPath: ROUTE_PATH.LOGIN
          }),
          next
        )
      } else if (justLoaded) {
        // 首屏进入：to 是在动态路由注册前匹配的，必须用就绪后的路由表重新解析
        if (isNotFoundRoute(router.resolve(to.fullPath).matched)) {
          nextToSafeHome(
            getSafeHomePath({
              redirect: getRedirectParam(from),
              target: to.fullPath,
              currentPath: to.path
            }),
            next
          )
        } else {
          const redirect = getRedirectParam(from) ?? to.fullPath
          // 修复跳转时不带参数的问题
          const redirectLocation = parseRouteLocation(redirect)
          const nextData =
            to.fullPath === redirect
              ? { ...to, replace: true }
              : { ...redirectLocation, replace: true }
          next(nextData)
        }
      } else if (isNotFoundRoute(to.matched)) {
        // 路由表已就绪：刷新直连 / 手输无权 URL 不再落 404，改送安全落地页
        nextToSafeHome(
          getSafeHomePath({
            redirect: getRedirectParam(from),
            target: to.fullPath,
            currentPath: to.path
          }),
          next
        )
      } else {
        next()
      }
    } else {
      if (whiteList.some((path) => to.path === path || to.path.startsWith(`${path}/`))) {
        next()
      } else {
        next(`${ROUTE_PATH.LOGIN}?redirect=${encodeURIComponent(to.fullPath)}`) // 否则全部重定向到登录页
      }
    }
  } catch (error) {
    // 令牌失效 / 后端返回 401 / 本地缓存损坏时，必须在这里兜住：
    // 一旦这个守卫的 Promise reject，next() 就永远不会被调用，router.isReady() 也永不 resolve，
    // app.mount() 不会执行，页面会永远停在 index.html 的首屏 loading 上（用户只看到一直转圈）。
    console.error('[permission] 路由守卫异常，清理登录态并跳转登录页：', error)
    isRelogin.show = false
    try {
      removeToken()
      deleteUserCache()
    } catch (cleanupError) {
      console.error('[permission] 清理本地登录缓存失败：', cleanupError)
    }
    // 已经在白名单页面时直接放行，避免因缓存反复抛错造成重定向死循环
    if (whiteList.some((path) => to.path === path || to.path.startsWith(`${path}/`))) {
      next()
    } else {
      next(`${ROUTE_PATH.LOGIN}?redirect=${encodeURIComponent(to.fullPath)}`)
    }
  }
})

router.afterEach((to) => {
  useTitle(to?.meta?.title as string)
  done() // 结束Progress
  loadDone()
})
