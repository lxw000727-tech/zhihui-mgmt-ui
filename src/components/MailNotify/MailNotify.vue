<template>
  <div class="mail-notify relative flex items-center px-10px">
    <el-tooltip content="邮件中心" placement="bottom" :show-after="300">
      <el-dropdown trigger="click" @visible-change="onDropdown">
        <el-badge :value="unreadCount" :hidden="!unreadCount" :max="99">
          <div class="cursor-pointer flex items-center">
            <Icon icon="ep:message" :size="18" class="mail-icon" />
          </div>
        </el-badge>
        <template #dropdown>
          <el-dropdown-menu class="!w-320px">
            <div class="px-12px py-6px flex items-center justify-between">
              <span class="font-bold">未读邮件（{{ unreadCount }}）</span>
              <el-link type="primary" @click="goMailCenter">进入邮件中心</el-link>
            </div>
            <template v-if="recentList.length">
              <el-dropdown-item
                v-for="m in recentList"
                :key="m.id"
                @click="openMail(m.id)"
                class="!px-12px"
              >
                <div class="w-full">
                  <div class="flex items-center gap-4px">
                    <el-tag size="small" :type="typeTag(m.type)">{{ m.typeName }}</el-tag>
                    <span class="truncate" :class="{ 'font-bold': !m.readFlag }">{{ m.subject }}</span>
                  </div>
                  <div class="text-12px text-gray-400">{{ m.senderName }} · {{ formatDate(m.sendTime) }}</div>
                </div>
              </el-dropdown-item>
            </template>
            <el-dropdown-item v-else disabled>
              <span class="text-gray-400">暂无未读邮件</span>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </el-tooltip>
  </div>
</template>

<script setup lang="ts">
import { MailApi } from '@/api/system/mail'
import { formatDate } from '@/utils/formatTime'
import { ROUTE_PATH } from '@/router/pathConstants'

defineOptions({ name: 'MailNotify' })

const router = useRouter()

const unreadCount = ref(0)
const recentList = ref<any[]>([])
const lastSeenId = ref<number>(0)

const typeTag = (type: number) => (type === 2 ? 'warning' : type === 3 ? 'success' : type === 4 ? 'danger' : 'primary')

/** 拉取未读汇总 + 最近列表 */
const refresh = async (silent = true) => {
  try {
    const summary = await MailApi.getUnreadSummary()
    const count = summary.count || 0
    // 发现新邮件 → 右上角悬浮弹窗提示
    if (silent && summary.latestId && !summary.latestRead && summary.latestId !== lastSeenId.value) {
      const { ElNotification } = await import('element-plus')
      ElNotification({
        title: '收到' + (summary.latestTypeName || '邮件'),
        message: summary.latestSubject,
        type: 'info',
        duration: 6000,
        onClick: () => openMail(summary.latestId)
      })
    }
    lastSeenId.value = summary.latestId || 0
    unreadCount.value = count
    // 拉取最近 5 封用于下拉面板
    if (count > 0) {
      const page = await MailApi.getInboxPage({ pageNo: 1, pageSize: 5 })
      recentList.value = page.list
    } else {
      recentList.value = []
    }
  } catch (e) {
    // L131：顶栏角标属后台静默轮询，失败一律不提示（权限提示由请求层 silentError 关闭）
    console.warn('[MailNotify] 未读邮件拉取失败，已静默:', e)
  }
}

const onDropdown = (visible: boolean) => {
  if (visible) refresh(true)
}

const openMail = async (id: number) => {
  await MailApi.markRead(id)
  await router.push(ROUTE_PATH.MAIL_CENTER)
  refresh(true)
}

const goMailCenter = () => {
  router.push(ROUTE_PATH.MAIL_CENTER)
}

let timer: any = null
onMounted(() => {
  refresh(true)
  // 每 60 秒轮询新邮件 → 悬浮弹窗提示
  timer = setInterval(() => refresh(true), 60 * 1000)
})
onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style lang="scss" scoped>
.mail-icon {
  color: var(--top-header-text-color);
  &:hover {
    color: var(--el-color-primary);
  }
}
</style>
