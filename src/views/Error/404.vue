<template>
  <Error @error-click="handleBackHome" />
</template>
<script lang="ts" setup>
import { ROUTE_PATH } from '@/router/pathConstants'
import { getSafeHomePath } from '@/router/safeHome'
import { parseRouteLocation } from '@/utils/routeParams'
defineOptions({ name: 'Error404' })
const { push } = useRouter()
const route = useRoute()
const { t } = useI18n()
const message = useMessage()

// L124：原目标 HOME 对当前账号不可达时回退到安全落地页；完全无可达页时只提示、不跳转（防死循环）
const handleBackHome = async () => {
  const safePath = getSafeHomePath({ target: ROUTE_PATH.HOME, currentPath: route.path })
  if (!safePath) {
    message.warning(t('error.noReachableHome'))
    return
  }
  await push(parseRouteLocation(safePath))
}
</script>
