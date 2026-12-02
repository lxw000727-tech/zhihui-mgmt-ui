<script lang="tsx">
import { PropType, nextTick, onBeforeUnmount, onMounted } from 'vue'
import { ElMenu, ElInput, ElScrollbar } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import type { MenuInstance } from 'element-plus'
import { useAppStore } from '@/store/modules/app'
import { usePermissionStore } from '@/store/modules/permission'
import { useRenderMenuItem } from './components/useRenderMenuItem'
import { hasOneShowingChild } from './helper'
import { isUrl } from '@/utils/is'
import { useDesign } from '@/hooks/web/useDesign'
import { createRouteLocation, resolveDynamicPath } from '@/utils/routeParams'
import { isHeaderNavLayout, isHorizontalMenuLayout, isTwoColumnLayout } from '@/utils/layout'
import { cloneDeep } from 'lodash-es'
import { pathResolve } from '@/utils/routerHelper'
import {
  findRouteByPath,
  getRootMenuActivePath,
  getRootMenuRoute,
  normalizeMenuTargetPath
} from './menuRoute'

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('menu')

export default defineComponent({
  name: 'Menu',
  props: {
    mode: {
      type: String as PropType<'horizontal' | 'vertical'>,
      default: undefined
    },
    menuSelect: {
      type: Function as PropType<(index: string) => void>,
      default: undefined
    },
    rootOnly: {
      type: Boolean,
      default: false
    },
    theme: {
      type: String as PropType<'header' | 'menu'>,
      default: 'menu'
    },
    split: {
      type: Boolean,
      default: false
    },
    menus: {
      type: Array as PropType<AppRouteRecordRaw[]>,
      default: undefined
    }
  },
  setup(props) {
    const appStore = useAppStore()

    const layout = computed(() => appStore.getLayout)

    const { push, currentRoute, resolve } = useRouter()

    const { t } = useI18n()

    const permissionStore = usePermissionStore()

    const menuWrapRef = ref<HTMLElement>()

    const menuRef = ref<MenuInstance>()

    const menuMode = computed(
      (): 'vertical' | 'horizontal' =>
        props.mode || (isHorizontalMenuLayout(unref(layout)) ? 'horizontal' : 'vertical')
    )

    const collapse = computed(() => appStore.getCollapse)

    const uniqueOpened = computed(() => appStore.getUniqueOpened)

    const horizontalOverflowOpened = ref(false)

    const horizontalOverflowStyle = ref<Record<string, string>>({})

    const horizontalOverflowRoutes = ref<AppRouteRecordRaw[]>([])

    const getRootOnlyMenuRoute = (route: AppRouteRecordRaw): AppRouteRecordRaw => {
      const firstVisibleChild = route.children?.find((child) => !child.meta?.hidden)
      const meta =
        route.meta?.title || !firstVisibleChild
          ? route.meta
          : {
              ...route.meta,
              icon: firstVisibleChild.meta?.icon,
              title: firstVisibleChild.meta?.title
            }
      return {
        ...route,
        children: undefined,
        meta
      }
    }

    const routers = computed(() => {
      const sourceRouters =
        props.menus ||
        (props.split ? permissionStore.getMenuTabRouters : permissionStore.getRouters)
      if (!props.rootOnly) {
        return sourceRouters
      }
      return sourceRouters.map(getRootOnlyMenuRoute)
    })

    const activeMenu = computed(() => {
      const { meta, path } = unref(currentRoute)
      const currentPath = (meta.activeMenu as string) || path
      if (props.rootOnly) {
        return (
          permissionStore.getMenuRootPath ||
          getRootMenuActivePath(permissionStore.getRouters, currentPath)
        )
      }
      // if set path, the sidebar will highlight the path you set
      if (meta.activeMenu) {
        return normalizeMenuTargetPath(meta.activeMenu as string)
      }
      return path
    })

    const menuBgColor = computed(() =>
      props.theme === 'header' ? 'var(--top-header-bg-color)' : 'var(--left-menu-bg-color)'
    )

    const menuTextColor = computed(() =>
      props.theme === 'header' ? 'var(--top-header-text-color)' : 'var(--left-menu-text-color)'
    )

    const menuActiveTextColor = computed(() =>
      props.theme === 'header' ? 'var(--el-color-primary)' : 'var(--left-menu-text-active-color)'
    )

    const getFirstChildPath = (
      route: AppRouteRecordRaw,
      parentPath: string
    ): string | undefined => {
      const firstChild = route.children?.find((child) => !child.meta?.hidden)
      if (!firstChild) {
        return undefined
      }
      const childPath = pathResolve(parentPath, firstChild.path)
      if (firstChild.redirect) {
        return firstChild.redirect as string
      }
      if (firstChild.children?.length) {
        return getFirstChildPath(firstChild, childPath) || childPath
      }
      return childPath
    }

    const isSubMenuRoute = (route: AppRouteRecordRaw) => {
      const children = route.children || []
      const { oneShowingChild, onlyOneChild } = hasOneShowingChild(children, route)
      return (
        !!children.length &&
        !(
          oneShowingChild &&
          (!onlyOneChild?.children || onlyOneChild?.noShowingChildren) &&
          !route.meta?.alwaysShow
        )
      )
    }

    /* ===== F++ 菜单搜索：纯前端过滤现有菜单树 ===== */
    const searchKeyword = ref('')
    const savedOpenedPaths = ref<string[]>([])
    const restoringSearch = ref(false)
    const isSearching = computed(() => searchKeyword.value.trim().length > 0)
    const getMenuTitle = (meta?: AppRouteRecordRaw['meta']) =>
      meta?.title ? String(t(meta.title as string)) : ''

    const filterMenuRoutes = (routes: AppRouteRecordRaw[], keyword: string): AppRouteRecordRaw[] => {
      const kw = keyword.trim().toLowerCase()
      if (!kw) {
        return routes
      }
      const result: AppRouteRecordRaw[] = []
      routes.forEach((route) => {
        if (route.meta?.hidden) {
          return
        }
        const children = route.children ? filterMenuRoutes(route.children, keyword) : []
        const selfMatch = getMenuTitle(route.meta).toLowerCase().includes(kw)
        if (selfMatch || children.length > 0) {
          result.push({ ...route, children: children.length > 0 ? children : undefined })
        }
      })
      return result
    }

    const displayRouters = computed(() =>
      isSearching.value ? filterMenuRoutes(unref(routers), searchKeyword.value) : unref(routers)
    )

    const getOpenedPaths = (): string[] => {
      const root = unref(menuWrapRef)
      if (!root) {
        return []
      }
      return Array.from(root.querySelectorAll<HTMLElement>('.el-sub-menu.is-opened'))
        .map((el) => {
          let component = (el as any).__vueParentComponent
          while (component) {
            if (typeof component.props?.index === 'string') {
              return component.props.index as string
            }
            component = component.parent
          }
          return ''
        })
        .filter(Boolean)
    }

    watch(searchKeyword, async (value, oldValue) => {
      const active = String(value || '').trim().length > 0
      const wasActive = String(oldValue || '').trim().length > 0
      if (active && !wasActive) {
        savedOpenedPaths.value = getOpenedPaths()
      }
      if (!active && wasActive) {
        restoringSearch.value = true
      }
      await nextTick()
      await new Promise((resolve) => setTimeout(resolve, 0))
      const menu = unref(menuRef)
      if (!menu) {
        return
      }
      getOpenedPaths().forEach((path) => {
        try {
          menu.close(path)
        } catch {
          // 忽略已卸载的菜单项
        }
      })
      if (!active) {
        savedOpenedPaths.value.forEach((path) => {
          try {
            menu.open(path)
          } catch {
            // 忽略未注册的层级
          }
        })
        savedOpenedPaths.value = []
        setTimeout(() => {
          restoringSearch.value = false
        }, 100)
      }
    })

    // 折叠成图标栏时退出搜索，保证图标栏仍显示完整菜单
    watch(collapse, (value) => {
      if (value && searchKeyword.value) {
        searchKeyword.value = ''
      }
    })

    const findOpenMenuPaths = (
      routes: AppRouteRecordRaw[],
      targetPath: string,
      parentPath = '/',
      parents: string[] = []
    ): string[] => {
      for (const route of routes) {
        if (route.meta?.hidden) {
          continue
        }
        const fullPath = isUrl(route.path) ? route.path : pathResolve(parentPath, route.path)
        const resolvedFullPath = isUrl(fullPath)
          ? fullPath
          : resolveDynamicPath(fullPath, route.meta?.params as Record<string, any>)
        const nextParents = isSubMenuRoute(route) ? [...parents, resolvedFullPath] : parents
        const matchedSelf = fullPath === targetPath || resolvedFullPath === targetPath
        const matchedChild = route.children?.length
          ? findOpenMenuPaths(route.children, targetPath, fullPath, nextParents)
          : []

        if (matchedChild.length) {
          return matchedChild
        }
        if (
          matchedSelf ||
          (!isUrl(resolvedFullPath) &&
            resolvedFullPath !== '/' &&
            targetPath.startsWith(`${resolvedFullPath}/`))
        ) {
          return nextParents
        }
      }
      return []
    }

    const defaultOpeneds = computed(() => {
      if (unref(menuMode) === 'horizontal') {
        return []
      }
      if (props.rootOnly) {
        return []
      }
      const openedByRoute = findOpenMenuPaths(
        unref(routers),
        normalizeMenuTargetPath(unref(activeMenu))
      )
      if (openedByRoute.length > 0) {
        return openedByRoute
      }
      // 当前路由不在任何子菜单内（例如停留在首页）时：
      // 默认展开第一个「拥有子菜单」的根模块，即当前用户自己的业务模块
      const firstRootWithChildren = unref(routers).find(
        (route) => !route.meta?.hidden && (route.children?.length || 0) > 0
      )
      if (!firstRootWithChildren) {
        return []
      }
      return [
        isUrl(firstRootWithChildren.path)
          ? firstRootWithChildren.path
          : pathResolve('/', firstRootWithChildren.path)
      ]
    })

    let lastAutoOpeneds: string[] = []

    const warnMenuOpenError = (action: 'close' | 'open', path: string, error: unknown) => {
      if (!import.meta.env.DEV) {
        return
      }
      console.warn(`[Menu] Failed to ${action} submenu "${path}"`, error)
    }

    const setSplitMenus = (targetPath: string) => {
      const rootInfo = getRootMenuRoute(permissionStore.getRouters, targetPath)
      const rootPath =
        rootInfo?.fullPath || getRootMenuActivePath(permissionStore.getRouters, targetPath)
      const rootRoute = rootInfo?.route
      const children = rootRoute?.children?.length
        ? cloneDeep(rootRoute.children).map((child) => {
            child.path = pathResolve(rootPath, child.path)
            return child
          })
        : []
      permissionStore.setMenuRootPath(rootPath)
      permissionStore.setMenuTabRouters(children)
    }

    watch(
      () =>
        [
          (unref(currentRoute).meta.activeMenu as string) || unref(currentRoute).path,
          permissionStore.getRouters,
          props.rootOnly,
          props.split
        ] as const,
      ([path, _routers, rootOnly, split]) => {
        if (split) {
          setSplitMenus(path)
        } else if (rootOnly) {
          permissionStore.setMenuRootPath(getRootMenuActivePath(permissionStore.getRouters, path))
        }
      },
      {
        immediate: true
      }
    )

    const syncDefaultOpeneds = () => {
      if (unref(menuMode) === 'horizontal' || props.rootOnly) {
        lastAutoOpeneds = []
        return
      }
      if (isSearching.value || restoringSearch.value) {
        return
      }
      nextTick(() => {
        const menu = unref(menuRef)
        if (!menu) {
          return
        }
        const nextOpeneds = unref(defaultOpeneds)
        if (unref(uniqueOpened)) {
          lastAutoOpeneds
            .filter((path) => !nextOpeneds.includes(path))
            .forEach((path) => {
              try {
                menu.close(path)
              } catch (error) {
                warnMenuOpenError('close', path, error)
              }
            })
        }
        nextOpeneds.forEach((path) => {
          try {
            menu.open(path)
          } catch (error) {
            warnMenuOpenError('open', path, error)
          }
        })
        lastAutoOpeneds = [...nextOpeneds]
      })
    }

    watch(
      () =>
        [
          unref(menuMode),
          unref(collapse),
          unref(defaultOpeneds).join(','),
          unref(uniqueOpened)
        ] as const,
      syncDefaultOpeneds,
      {
        flush: 'post',
        immediate: true
      }
    )

    const scrollActiveHorizontalMenuIntoView = () => {
      if (unref(menuMode) !== 'horizontal') {
        return
      }
      nextTick(() => {
        const wrapper = unref(menuWrapRef)
        const activeItem = wrapper?.querySelector<HTMLElement>(
          '.el-menu--horizontal > .el-menu-item.is-active,.el-menu--horizontal > .el-sub-menu.is-active'
        )
        if (!wrapper || !activeItem) {
          return
        }
        const wrapperRect = wrapper.getBoundingClientRect()
        const itemRect = activeItem.getBoundingClientRect()
        if (itemRect.left < wrapperRect.left) {
          wrapper.scrollLeft -= wrapperRect.left - itemRect.left
        } else if (itemRect.right > wrapperRect.right) {
          wrapper.scrollLeft += itemRect.right - wrapperRect.right
        }
      })
    }

    watch(
      () => [unref(activeMenu), unref(menuMode), unref(routers)] as const,
      scrollActiveHorizontalMenuIntoView,
      {
        flush: 'post',
        immediate: true
      }
    )

    const openHorizontalOverflowMenu = (event: Event) => {
      if (unref(menuMode) !== 'horizontal') {
        return
      }
      const target = event.target as HTMLElement | null
      const trigger = target?.closest<HTMLElement>('.el-sub-menu__hide-arrow')
      if (!trigger) {
        return
      }
      if (event.type === 'click') {
        event.preventDefault()
        event.stopPropagation()
      }
      const rect = trigger.getBoundingClientRect()
      horizontalOverflowRoutes.value = getHorizontalOverflowRoutes()
      horizontalOverflowStyle.value = {
        left: `${rect.left}px`,
        minWidth: '200px',
        position: 'fixed',
        right: 'auto',
        top: `${rect.bottom + 6}px`,
        zIndex: '5000'
      }
      horizontalOverflowOpened.value = true
    }

    onMounted(() => {
      const wrapper = unref(menuWrapRef)
      wrapper?.addEventListener('click', openHorizontalOverflowMenu, true)
      wrapper?.addEventListener('mouseover', openHorizontalOverflowMenu, true)
    })

    onBeforeUnmount(() => {
      const wrapper = unref(menuWrapRef)
      wrapper?.removeEventListener('click', openHorizontalOverflowMenu, true)
      wrapper?.removeEventListener('mouseover', openHorizontalOverflowMenu, true)
    })

    const menuSelect = (index: string) => {
      horizontalOverflowOpened.value = false
      if (props.menuSelect) {
        props.menuSelect(index)
      }
      // 自定义事件
      if (isUrl(index)) {
        window.open(index)
      } else {
        const routeInfo = props.rootOnly
          ? getRootMenuRoute(permissionStore.getRouters, index)
          : findRouteByPath(permissionStore.getRouters, index)
        const link = routeInfo?.route.meta?.link
        if (typeof link === 'string') {
          window.open(link)
          return
        }
        const targetPath =
          props.rootOnly && routeInfo?.route.children?.length
            ? (routeInfo.route.redirect as string) ||
              getFirstChildPath(routeInfo.route, routeInfo.fullPath)
            : index

        if (targetPath) {
          const targetRouteInfo = findRouteByPath(permissionStore.getRouters, targetPath)
          const targetLocation = createRouteLocation(
            targetPath,
            targetRouteInfo?.route.meta,
            targetRouteInfo?.route.name
          )
          if (resolve(targetLocation).fullPath === unref(currentRoute).fullPath) {
            return
          }
          push(targetLocation)
        }
      }
    }

    const renderMenuWrap = () => {
      if (isHeaderNavLayout(unref(layout)) || unref(menuMode) === 'horizontal') {
        return renderMenu()
      } else {
        return <ElScrollbar class={`${prefixCls}__scroll`}>{renderMenu()}</ElScrollbar>
      }
    }

    const renderMenu = () => {
      return (
        <ElMenu
          ref={menuRef}
          defaultActive={unref(activeMenu)}
          defaultOpeneds={unref(defaultOpeneds)}
          mode={unref(menuMode)}
          menuTrigger={props.rootOnly && unref(menuMode) === 'horizontal' ? 'click' : 'hover'}
          collapse={
            unref(menuMode) === 'horizontal' || isTwoColumnLayout(unref(layout))
              ? false
              : unref(collapse)
          }
          uniqueOpened={unref(menuMode) === 'horizontal' ? false : isSearching.value ? false : unref(uniqueOpened)}
          backgroundColor={unref(menuBgColor)}
          ellipsis={unref(menuMode) === 'horizontal' ? true : undefined}
          textColor={unref(menuTextColor)}
          activeTextColor={unref(menuActiveTextColor)}
          popperClass={
            unref(menuMode) === 'vertical'
              ? `${prefixCls}-popper--vertical ${prefixCls}-popper--${props.theme}`
              : `${prefixCls}-popper--horizontal ${prefixCls}-popper--${props.theme}`
          }
          onSelect={menuSelect}
        >
          {{
            default: () => {
              const { renderMenuItem } = useRenderMenuItem()
              return renderMenuItem(unref(displayRouters))
            }
          }}
        </ElMenu>
      )
    }

    const getOverflowMenuIndex = (route: AppRouteRecordRaw): string => {
      const fullPath = isUrl(route.path) ? route.path : pathResolve('/', route.path)
      return isUrl(fullPath)
        ? fullPath
        : resolveDynamicPath(fullPath, route.meta?.params as Record<string, any>)
    }

    const isVisibleElement = (element: HTMLElement) => {
      const rect = element.getBoundingClientRect()
      const style = window.getComputedStyle(element)
      return (
        rect.width > 0 &&
        rect.height > 0 &&
        style.display !== 'none' &&
        style.visibility !== 'hidden'
      )
    }

    const getVisibleHorizontalRootCount = () => {
      const menu = unref(menuWrapRef)?.querySelector<HTMLElement>('.el-menu--horizontal')
      if (!menu) {
        return 0
      }
      return Array.from(menu.children).filter((item) => {
        const element = item as HTMLElement
        return (
          element.matches('.el-menu-item,.el-sub-menu') &&
          !element.classList.contains('el-sub-menu__hide-arrow') &&
          isVisibleElement(element)
        )
      }).length
    }

    const getHorizontalOverflowRoutes = () => {
      const visibleRoutes = unref(routers).filter((route) => !route.meta?.hidden)
      const menu = unref(menuWrapRef)?.querySelector<HTMLElement>('.el-menu--horizontal')
      const moreMenu = menu?.querySelector(':scope > .el-sub-menu.el-sub-menu__hide-arrow')
      if (!moreMenu) {
        return []
      }
      const visibleRootCount = getVisibleHorizontalRootCount()
      return visibleRoutes.slice(Math.min(visibleRootCount, visibleRoutes.length))
    }

    const renderHorizontalOverflowFallback = () => {
      if (!props.rootOnly || unref(menuMode) !== 'horizontal') {
        return undefined
      }
      const overflowRoutes = unref(horizontalOverflowRoutes)
      if (!overflowRoutes.length) {
        return undefined
      }
      return (
        <div
          class={[
            'el-popper is-pure is-light el-tooltip',
            `${prefixCls}-overflow-fallback`,
            {
              'is-open': unref(horizontalOverflowOpened)
            },
            `${prefixCls}-popper--horizontal`,
            `${prefixCls}-popper--${props.theme}`
          ]}
          style={unref(horizontalOverflowStyle)}
          onMouseleave={() => {
            horizontalOverflowOpened.value = false
          }}
        >
          <ul class="el-menu el-menu--popup">
            {overflowRoutes.map((route) => (
              <li
                key={getOverflowMenuIndex(route)}
                class="el-menu-item"
                role="menuitem"
                onClick={() => menuSelect(getOverflowMenuIndex(route))}
              >
                {route.meta?.title ? t(route.meta.title as string) : ''}
              </li>
            ))}
          </ul>
        </div>
      )
    }

    return () => (
      <div
        id={prefixCls}
        ref={menuWrapRef}
        class={[
          `${prefixCls} ${prefixCls}__${unref(menuMode)}`,
          `${prefixCls}--${props.theme}`,
          'h-[100%] overflow-hidden flex-col bg-[var(--left-menu-bg-color)]',
          {
            [`${prefixCls}--searching`]: isSearching.value,
            'w-[var(--left-menu-min-width)]':
              unref(collapse) &&
              !isTwoColumnLayout(unref(layout)) &&
              unref(menuMode) !== 'horizontal',
            'w-[var(--left-menu-max-width)]':
              !unref(collapse) &&
              !isTwoColumnLayout(unref(layout)) &&
              unref(menuMode) !== 'horizontal'
          }
        ]}
        style={{
          backgroundColor: unref(menuBgColor)
        }}
      >
        {unref(menuMode) === 'vertical' && !unref(collapse) ? (
          <div class={`${prefixCls}__search`}>
            <ElInput
              modelValue={searchKeyword.value}
              onUpdate:modelValue={(value: string) => {
                searchKeyword.value = value
              }}
              placeholder="搜索菜单"
              clearable
              prefixIcon={Search}
            />
          </div>
        ) : null}
        {isSearching.value && !unref(collapse) && unref(displayRouters).length === 0 ? (
          <div class={`${prefixCls}__search-empty`}>无匹配菜单</div>
        ) : (
          renderMenuWrap()
        )}
        {renderHorizontalOverflowFallback()}
      </div>
    )
  }
})
</script>

<style lang="scss" scoped>
$prefix-cls: #{$namespace}-menu;

.#{$prefix-cls} {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden !important;
  overflow-x: hidden !important;
  transition: width var(--transition-time-02);

  &__search {
    flex: none;
    padding: 10px 14px 8px;
  }

  &__search :deep(.#{$elNamespace}-input__wrapper) {
    min-height: 32px;
    padding: 0 10px;
    border: none;
    border-radius: 8px;
    background: rgba(120, 120, 128, 0.12);
    box-shadow: none;
  }

  &__search :deep(.#{$elNamespace}-input__inner) {
    font-size: var(--nav-search-font);
  }

  &__search-empty {
    padding: 18px 16px;
    color: #8e8e93;
    font-size: 13px;
  }

  &__scroll {
    flex: 1 1 auto;
    min-height: 0;
    height: auto !important;
    overflow: hidden;
  }

  &__scroll :deep(.#{$elNamespace}-scrollbar__wrap),
  &__scroll :deep(.#{$elNamespace}-scrollbar__view) {
    overflow-x: hidden !important;
  }

  &__scroll :deep(.#{$elNamespace}-scrollbar__bar.is-horizontal) {
    display: none !important;
  }

  /* 搜索态强制展示过滤后的祖先链，避免 ElMenu 注册时序影响自动展开 */
  &--searching :deep(.#{$elNamespace}-menu--inline) {
    display: block !important;
  }

  &--searching :deep(.#{$elNamespace}-sub-menu__icon-arrow) {
    transform: rotate(90deg);
  }

  :deep(.#{$elNamespace}-menu) {
    width: 100% !important;
    border-right: none;
    overflow-x: hidden !important;

    /* 菜单项统一圆角胶囊 + 过渡，视觉更柔和 */
    .#{$elNamespace}-menu-item,
    .#{$elNamespace}-sub-menu__title {
      border-radius: 9px;
      margin: 2px 8px;
      transition:
        background-color 0.2s ease,
        color 0.2s ease,
        transform 0.2s ease;
    }

    /* 长菜单名溢出保护：文字超宽时省略号截断，不得遮挡右侧折叠箭头 */
    .#{$elNamespace}-menu-item,
    .#{$elNamespace}-sub-menu__title {
      overflow: hidden;

      .v-menu__title {
        display: inline-block;
        max-width: 100%;
        vertical-align: middle;
      }

      .#{$elNamespace}-sub-menu__icon-arrow {
        z-index: 1; /* 箭头始终浮于文字之上，双保险 */
      }
    }

    /* ===== F++ 响应式层级：尺寸变量随窗口宽度连续变化 ===== */
    // 一级：大字留白、深色粗体
    > .v-menu__item--level-1 > .#{$elNamespace}-sub-menu__title,
    > .el-menu-item.v-menu__item--level-1 {
      height: var(--nav-l1-height) !important;
      line-height: var(--nav-l1-height) !important;
      margin: 1px 8px;
      padding-left: 10px !important;
      color: #1d1d1f !important;
      font-size: var(--nav-l1-font) !important;
      font-weight: 700 !important;
      border-radius: 8px;
    }

    .v-menu__item--level-1 .v-icon {
      width: var(--nav-icon-size);
      height: var(--nav-icon-size);
      font-size: var(--nav-icon-size);
      margin-right: 8px;
    }

    // 二级：深色 600、缩进随动
    .#{$elNamespace}-menu--inline > .v-menu__item--level-2 > .#{$elNamespace}-sub-menu__title,
    .#{$elNamespace}-menu--inline > .el-menu-item.v-menu__item--level-2 {
      height: var(--nav-l2-height) !important;
      line-height: var(--nav-l2-height) !important;
      margin: 1px 8px;
      padding-left: var(--nav-l2-indent) !important;
      color: #1d1d1f !important;
      font-size: var(--nav-l2-font) !important;
      font-weight: 600 !important;
      border-radius: 8px;
    }

    // 三级：次深色常规字重；引导线在容器左侧，文字距线约 14px
    .#{$elNamespace}-menu--inline > .el-menu-item.v-menu__item--level-3,
    .#{$elNamespace}-menu--inline > .v-menu__item--level-3 > .#{$elNamespace}-sub-menu__title {
      height: var(--nav-l3-height) !important;
      line-height: var(--nav-l3-height) !important;
      margin: 1px 8px;
      padding-left: var(--nav-l3-indent) !important;
      color: #3a3a3c !important;
      font-size: var(--nav-l3-font) !important;
      font-weight: 400 !important;
      border-radius: 8px;
    }

    // 二级展开的三级容器：文档流内展开 + 发丝引导线（不是浮层）
    .v-menu__item--level-2 > .#{$elNamespace}-menu {
      position: relative;
      padding: 0 !important;
      background: transparent !important;
      border: none !important;
      box-shadow: none !important;

      &::before {
        content: '';
        position: absolute;
        left: var(--nav-guide-left);
        top: 4px;
        bottom: 4px;
        width: 1px;
        background: rgba(0, 0, 0, 0.08);
        pointer-events: none;
      }
    }

    // 子菜单 inline，禁止浮层/块状位移
    .#{$elNamespace}-menu--inline {
      background: transparent !important;
      border: none !important;
      box-shadow: none !important;
    }

    // 长菜单名单行省略，不撑宽、不换行
    .#{$elNamespace}-menu-item,
    .#{$elNamespace}-sub-menu__title {
      margin-top: 1px;
      margin-bottom: 1px;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;

      .v-menu__title {
        min-width: 0;
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .#{$elNamespace}-sub-menu__icon-arrow {
        flex-shrink: 0;
        z-index: 1;
      }
    }

    // 子菜单箭头：展开后下转（90°）
    .#{$elNamespace}-sub-menu__icon-arrow {
      width: 13px;
      height: 13px;
      color: #86868b;
      opacity: 1;
      transition: transform 0.2s ease;
    }

    .#{$elNamespace}-sub-menu.is-opened
      > .#{$elNamespace}-sub-menu__title
      .#{$elNamespace}-sub-menu__icon-arrow {
      color: #3a3a3c;
      transform: rotate(90deg);
    }

    // 当前叶子：唯一浅蓝灰 pill；不要左竖条
    .#{$elNamespace}-menu-item.is-active {
      position: relative;
      color: #2f6df6 !important;
      background: rgba(47, 109, 246, 0.12) !important;
      font-weight: 600 !important;

      &::before {
        display: none !important;
      }

      &:hover {
        color: #2f6df6 !important;
        background: rgba(47, 109, 246, 0.12) !important;
      }
    }

    // 选中态与各级字号规则同权重，确保三级选中仍为蓝色 600
    .#{$elNamespace}-menu-item.is-active.v-menu__item--level-1,
    .#{$elNamespace}-menu-item.is-active.v-menu__item--level-2,
    .#{$elNamespace}-menu-item.is-active.v-menu__item--level-3 {
      color: #2f6df6 !important;
      background: rgba(47, 109, 246, 0.12) !important;
      font-weight: 600 !important;
    }

    // 父亲/已展开父级不填充；仅保留层级字号色
    .#{$elNamespace}-sub-menu.is-active > .#{$elNamespace}-sub-menu__title,
    .#{$elNamespace}-sub-menu.is-opened > .#{$elNamespace}-sub-menu__title {
      background: transparent !important;

      &::before {
        display: none !important;
      }
    }

    .#{$elNamespace}-sub-menu__title,
    .#{$elNamespace}-menu-item:not(.is-active) {
      background-color: transparent;
    }

    @media (hover: hover) {
      .#{$elNamespace}-menu-item:not(.is-active):hover,
      .#{$elNamespace}-sub-menu > .#{$elNamespace}-sub-menu__title:hover {
        background-color: rgba(120, 120, 128, 0.08) !important;
      }
    }

    // 键盘焦点：菜单项与父级标题保留可见外圈
    .#{$elNamespace}-menu-item:focus-visible,
    .#{$elNamespace}-sub-menu__title:focus-visible {
      outline: 2px solid color-mix(in srgb, var(--el-color-primary) 55%, transparent) !important;
      outline-offset: 2px;
    }
  }

  // 折叠图标条：active 图标用 accent 色，不铺整块色底
  :deep(.#{$elNamespace}-menu--collapse) {
    width: var(--left-menu-min-width);

    & > .#{$elNamespace}-menu-item.is-active,
    & > .#{$elNamespace}-sub-menu.is-active > .#{$elNamespace}-sub-menu__title {
      position: relative;
      color: var(--left-menu-text-active-color) !important;
      background-color: transparent !important;
    }

    & > .#{$elNamespace}-menu-item.is-active .#{$elNamespace}-icon,
    & > .#{$elNamespace}-sub-menu.is-active
      > .#{$elNamespace}-sub-menu__title
      .#{$elNamespace}-icon {
      color: var(--left-menu-text-active-color) !important;
    }
  }

  // 折叠动画的时候，就需要把文字给隐藏掉
  :deep(.horizontal-collapse-transition) {
    // transition: 0s width ease-in-out, 0s padding-left ease-in-out, 0s padding-right ease-in-out !important;
    .#{$prefix-cls}__title {
      display: none;
    }
  }

  // 垂直菜单
  &__vertical {
    :deep(.#{$elNamespace}-menu--vertical) {
      &:not(.#{$elNamespace}-menu--collapse) .#{$elNamespace}-sub-menu__title,
      .#{$elNamespace}-menu-item {
        padding-right: 0;
      }
    }
  }

  // 水平菜单
  &__horizontal {
    height: calc(var(--top-tool-height)) !important;
    min-width: 0;
    flex-shrink: 1;
    overflow: hidden;

    :deep(.#{$elNamespace}-menu--horizontal) {
      height: calc(var(--top-tool-height));
      min-width: 100%;
      border-bottom: none;
      // 重新设置底部高亮颜色
      & > .#{$elNamespace}-sub-menu.is-active {
        .#{$elNamespace}-sub-menu__title {
          border-bottom-color: var(--el-color-primary) !important;
        }
      }

      .#{$elNamespace}-menu-item.is-active {
        position: relative;

        &::after {
          display: none !important;
        }
      }

      .#{$prefix-cls}__title {
        /* stylelint-disable-next-line */
        max-height: calc(var(--top-tool-height) - 2px) !important;
        /* stylelint-disable-next-line */
        line-height: calc(var(--top-tool-height) - 2px);
      }
    }
  }

  &--header {
    :deep(.#{$elNamespace}-menu) {
      .is-active {
        & > .#{$elNamespace}-sub-menu__title {
          color: var(--el-color-primary) !important;
        }
      }

      .#{$elNamespace}-sub-menu__title,
      .#{$elNamespace}-menu-item {
        &:hover {
          color: var(--el-color-primary) !important;
          background-color: var(--top-header-hover-color) !important;
        }
      }

      .#{$elNamespace}-menu-item.is-active {
        color: var(--el-color-primary) !important;
        background-color: var(--top-header-bg-color) !important;

        &:hover {
          background-color: var(--top-header-hover-color) !important;
        }
      }

      .#{$elNamespace}-menu {
        .#{$elNamespace}-sub-menu__title,
        .#{$elNamespace}-menu-item:not(.is-active) {
          background-color: var(--top-header-bg-color) !important;
        }
      }
    }
  }
}

.#{$prefix-cls}-overflow-fallback {
  position: fixed;
  top: calc(var(--top-tool-height) + 6px);
  right: clamp(16px, 38vw, 640px);
  z-index: 5000;
  display: none;
  min-width: 200px;

  .#{$elNamespace}-menu {
    border: none;
  }
}

.#{$prefix-cls}__horizontal:has(.#{$elNamespace}-sub-menu__hide-arrow:hover)
  > .#{$prefix-cls}-overflow-fallback,
.#{$prefix-cls}-overflow-fallback:hover,
.#{$prefix-cls}-overflow-fallback.is-open {
  display: block;
}
</style>

<style lang="scss">
$prefix-cls: #{$namespace}-menu-popper;

/* 折叠态弹层：teleport 到 body，单独写全局段；只做胶囊高亮，不带引导线/淡背景 */
.#{$prefix-cls}--vertical {
  .el-menu--popup {
    padding: 6px;
    border-radius: 12px;

    .el-menu-item,
    .el-sub-menu__title {
      margin: 2px 0;
      border-radius: 8px;
      background-color: transparent;
    }

    .el-menu-item.is-active {
      color: var(--left-menu-text-active-color) !important;
      background-color: var(--left-menu-bg-active-color) !important;
      font-weight: 600 !important;

      &:hover {
        color: var(--left-menu-text-active-color) !important;
        background-color: var(--left-menu-bg-active-color) !important;
      }
    }

    @media (hover: hover) {
      .el-menu-item:not(.is-active):hover,
      .el-sub-menu__title:hover {
        color: var(--left-menu-text-color) !important;
        background-color: color-mix(
          in srgb,
          var(--left-menu-text-color) 5%,
          transparent
        ) !important;
      }

      .el-sub-menu.is-active > .el-sub-menu__title:hover {
        color: var(--left-menu-text-active-color) !important;
        background-color: transparent !important;
      }
    }

    .el-menu-item:focus-visible,
    .el-sub-menu__title:focus-visible {
      outline: 2px solid color-mix(in srgb, var(--el-color-primary) 55%, transparent) !important;
      outline-offset: 2px;
    }
  }
}

.#{$prefix-cls}--horizontal {
  // 设置选中时子标题的颜色
  .is-active {
    & > .el-sub-menu__title {
      color: var(--left-menu-text-active-color) !important;
    }
  }

  // 设置子菜单悬停的高亮和背景色
  .el-sub-menu__title,
  .el-menu-item {
    &:hover {
      color: var(--left-menu-text-active-color) !important;
      background-color: var(--left-menu-bg-color) !important;
    }
  }

  // 设置选中时的高亮背景
  .el-menu-item.is-active {
    position: relative;
    background-color: var(--left-menu-bg-active-color) !important;

    &:hover {
      background-color: var(--left-menu-bg-active-color) !important;
    }
  }
}

.#{$prefix-cls}--header {
  .is-active {
    & > .el-sub-menu__title {
      color: var(--el-color-primary) !important;
    }
  }

  .el-sub-menu__title,
  .el-menu-item {
    &:hover {
      color: var(--el-color-primary) !important;
      background-color: var(--top-header-hover-color) !important;
    }
  }

  .el-menu-item.is-active {
    background-color: var(--top-header-bg-color) !important;

    &:hover {
      background-color: var(--top-header-hover-color) !important;
    }
  }
}
</style>
