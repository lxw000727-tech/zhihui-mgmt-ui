import router from './router'
import type { RouteRecordRaw } from 'vue-router'
import { isRelogin } from '@/config/axios/service'
import { getAccessToken, removeToken } from '@/utils/auth'
import { deleteUserCache } from '@/hooks/web/useCache'
import { useTitle } from '@/hooks/web/useTitle'
import { useNProgress } from '@/hooks/web/useNProgress'
import { usePageLoading } from '@/hooks/web/usePageLoading'
import { useDictStoreWithOut } from '@/store/modules/dict'
import { useUserStoreWithOut } from '@/store/modules/user'
import { usePermissionStoreWithOut } from '@/store/modules/permission'
import { parseRouteLocation } from '@/utils/routeParams'
import { ROUTE_PATH } from '@/router/pathConstants'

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
  ...(import.meta.env.DEV ? [ROUTE_PATH.DEMO_COMPONENTS] : []),
  // ⚠ B4 退款页临时路由：仅 DEV 加入白名单（开发期自验；C 期随临时路由一并移除）
  ...(import.meta.env.DEV ? [ROUTE_PATH.DEV_SALE_REFUND] : [])
]

// 路由加载前
router.beforeEach(async (to, from, next) => {
  start()
  loadStart()
  try {
    if (getAccessToken()) {
      if (to.path === ROUTE_PATH.LOGIN) {
        next({ path: ROUTE_PATH.ROOT })
      } else {
        const dictStore = useDictStoreWithOut()
        const userStore = useUserStoreWithOut()
        const permissionStore = usePermissionStoreWithOut()
        // 异步加载字典
        // 另外，间接 issue：https://gitee.com/yudaocode/yudao-ui-admin-vue3/issues/ID9FLI
        if (!dictStore.getIsSetDict) {
          dictStore.setDictMap().then()
        }
        if (!userStore.getIsSetUser) {
          isRelogin.show = true
          await userStore.setUserInfoAction()
          isRelogin.show = false
          // 后端过滤菜单
          await permissionStore.generateRoutes()
          permissionStore.getAddRouters.forEach((route) => {
            try {
              router.addRoute(route as unknown as RouteRecordRaw) // 动态添加可访问路由表
            } catch (e) {
              // 单条路由非法时只跳过该条，不允许毒死整个动态路由注册（否则所有菜单都会 404）
              console.error('[permission] 动态路由注册失败，已跳过:', route?.path, e)
            }
          })
          const redirectPath = from.query.redirect
          // 修复跳转时不带参数的问题
          const redirect = typeof redirectPath === 'string' ? redirectPath : to.fullPath
          const redirectLocation = parseRouteLocation(redirect)
          const nextData =
            to.fullPath === redirect
              ? { ...to, replace: true }
              : { ...redirectLocation, replace: true }
          next(nextData)
        } else {
          next()
        }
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
