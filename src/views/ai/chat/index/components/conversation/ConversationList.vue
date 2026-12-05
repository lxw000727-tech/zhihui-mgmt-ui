<!--  AI 对话  -->
<template>
  <el-aside
    width="260px"
    class="h-100% relative flex flex-col justify-between px-2.5 pt-2.5 pb-0 overflow-hidden"
  >
    <!-- 左顶部：对话 -->
    <div class="h-100%">
      <el-button class="w-1/1 py-4.5" type="primary" @click="createConversation">
        <Icon icon="ep:plus" class="mr-5px" />
        新建对话
      </el-button>

      <!-- 左顶部：搜索对话 -->
      <el-input
        v-model="searchName"
        size="large"
        class="mt-5"
        placeholder="搜索会话名 / 对话内容"
        clearable
      >
        <template #prefix>
          <Icon icon="ep:search" />
        </template>
      </el-input>

      <!-- 左中间：对话列表 -->
      <div class="overflow-auto h-full">
        <!-- 情况零：搜索中 -->
        <el-empty
          v-if="isSearching && searchLoading"
          description="搜索中..."
          :image-size="50"
        />
        <!-- 情况一：加载中 -->
        <el-empty v-else-if="loading" description="." :v-loading="loading" />
        <!-- 情况一补充：搜索无结果 -->
        <el-empty
          v-else-if="isSearching && !Object.keys(conversationMap).some((k) => conversationMap[k].length)"
          description="没有找到匹配的会话或消息"
          :image-size="60"
        />
        <!-- 情况二：按照 group 分组，展示聊天会话 list 列表 -->
        <div v-for="conversationKey in Object.keys(conversationMap)" :key="conversationKey">
          <div class="mt-1.25 pt-2.5" v-if="conversationMap[conversationKey].length">
            <el-text class="mx-1" size="small" tag="b">
              {{ conversationKey }}
            </el-text>
          </div>
          <div
            class="mt-1.25"
            v-for="conversation in conversationMap[conversationKey]"
            :key="conversation.id"
            @click="handleConversationClick(conversation.id)"
            @mouseover="hoverConversationId = conversation.id"
            @mouseout="hoverConversationId = null"
          >
            <div
              class="flex flex-row justify-between flex-1 px-1.25 cursor-pointer rounded-1.25 items-center leading-7.5"
              :style="
                conversation.id === activeConversationId
                  ? 'background-color: var(--el-color-primary-light-9); border: 1px solid var(--el-color-primary-light-7);'
                  : ''
              "
            >
              <div class="flex flex-row items-center flex-1 min-w-0 overflow-hidden">
                <img
                  class="w-6.25 h-6.25 rounded-1.25 flex flex-row justify-center"
                  style="flex-shrink: 0"
                  :src="conversation.roleAvatar || roleAvatarDefaultImg"
                />
                <span
                  class="py-0.5 px-2.5"
                  style="
                    flex: 1 1 0;
                    min-width: 0;
                    overflow: hidden;
                    font-size: 14px;
                    font-weight: 400;
                    color: var(--el-text-color-regular);
                    text-overflow: ellipsis;
                    white-space: nowrap;
                  "
                  v-html="highlightKeyword(conversation.title)"
                >
                </span>
                <el-tag
                  v-if="isSearching && getMatchCount(conversation) > 0"
                  size="small"
                  type="info"
                  class="mr-1"
                >
                  {{ getMatchCount(conversation) }}
                </el-tag>
              </div>
              <div
                class="right-0.5 flex flex-row justify-center"
                style="color: var(--el-text-color-regular); flex-shrink: 0"
                v-show="hoverConversationId === conversation.id"
              >
                <el-button class="m-0" link @click.stop="handleTop(conversation)">
                  <el-icon title="置顶" v-if="!conversation.pinned"><Top /></el-icon>
                  <el-icon title="置顶" v-if="conversation.pinned"><Bottom /></el-icon>
                </el-button>
                <el-button class="m-0" link @click.stop="updateConversationTitle(conversation)">
                  <el-icon title="编辑">
                    <Icon icon="ep:edit" />
                  </el-icon>
                </el-button>
                <el-button class="m-0" link @click.stop="deleteChatConversation(conversation)">
                  <el-icon title="删除对话">
                    <Icon icon="ep:delete" />
                  </el-icon>
                </el-button>
              </div>
            </div>
            <!-- 搜索命中的对话内容片段 -->
            <div
              v-if="getMatchedMessages(conversation).length"
              class="ai-search-snippets"
            >
              <div
                v-for="msg in getMatchedMessages(conversation)"
                :key="msg.id"
                class="ai-search-snippet"
                @click.stop="handleMessageMatchClick(Number(msg.conversationId))"
              >
                <el-icon class="ai-search-snippet__icon">
                  <Icon :icon="msg.type === 'user' ? 'ep:user' : 'ep:chat-dot-round'" :size="11" />
                </el-icon>
                <span class="ai-search-snippet__text" v-html="highlightKeyword(buildSnippet(msg.content))"></span>
              </div>
            </div>
          </div>
        </div>
        <!-- 底部占位  -->
        <div class="h-160px w-100%"></div>
      </div>
    </div>

  </el-aside>
</template>

<script setup lang="ts">
import { ChatConversationApi, ChatConversationVO } from '@/api/ai/chat/conversation'
import { ChatMessageApi, ChatMessageVO } from '@/api/ai/chat/message'
import { Bottom, Top } from '@element-plus/icons-vue'
import roleAvatarDefaultImg from '@/assets/ai/gpt.svg'

/** 默认聊天角色：小普（绑定知识库，仅按知识库内容作答） */

const message = useMessage() // 消息弹窗

// 定义属性
const searchName = ref<string>('') // 对话搜索
const activeConversationId = ref<number | null>(null) // 选中的对话，默认为 null
const hoverConversationId = ref<number | null>(null) // 悬浮上去的对话
const conversationList = ref([] as ChatConversationVO[]) // 对话列表
const conversationMap = ref<any>({}) // 对话分组 (置顶、今天、三天前、一星期前、一个月前)
const loading = ref<boolean>(false) // 加载中
const loadingTime = ref<any>() // 加载中定时器

// 定义组件 props
const props = defineProps({
  activeId: {
    type: [Number, String],
    required: true
  },
  // 当前选中会话的消息数量：用于避免连续新建多个空白会话
  activeMessageCount: {
    type: Number,
    default: 0
  }
})

// 定义钩子
const emits = defineEmits([
  'onConversationCreate',
  'onConversationClick',
  'onConversationClear',
  'onConversationDelete'
])

/** 搜索对话（同时命中：会话标题 + 会话内的消息内容） */
const messageMatchMap = ref<Record<number, ChatMessageVO[]>>({})
const searchLoading = ref(false)
let searchTimer: any = null

const doSearch = async () => {
  const keyword = searchName.value.trim()
  // 1. 关键词为空：恢复全部数据
  if (!keyword) {
    messageMatchMap.value = {}
    conversationMap.value = await getConversationGroupByCreateTime(conversationList.value)
    return
  }
  // 2. 按消息内容检索（后端模糊匹配当前用户的消息）
  searchLoading.value = true
  try {
    const messages: ChatMessageVO[] = (await ChatMessageApi.searchMyChatMessages(keyword, 200)) || []
    const map: Record<number, ChatMessageVO[]> = {}
    messages.forEach((item) => {
      const cid = Number(item.conversationId)
      if (!map[cid]) {
        map[cid] = []
      }
      map[cid].push(item)
    })
    messageMatchMap.value = map
  } catch {
    messageMatchMap.value = {}
  } finally {
    searchLoading.value = false
  }
  // 3. 过滤：标题命中 或 消息命中
  const filterValues = conversationList.value.filter(
    (item) => item.title.includes(keyword) || !!messageMatchMap.value[Number(item.id)]
  )
  conversationMap.value = await getConversationGroupByCreateTime(filterValues)
}

/** 输入防抖搜索 */
watch(searchName, () => {
  if (searchTimer) {
    clearTimeout(searchTimer)
  }
  searchTimer = setTimeout(() => doSearch(), 300)
})

/** 是否处于搜索状态 */
const isSearching = computed(() => searchName.value.trim().length > 0)

/** 当前会话命中的消息（最多展示 2 条） */
const getMatchedMessages = (conversation: ChatConversationVO) => {
  if (!isSearching.value) {
    return []
  }
  return (messageMatchMap.value[Number(conversation.id)] || []).slice(0, 2)
}

/** 该会话命中的消息总数 */
const getMatchCount = (conversation: ChatConversationVO) => {
  return (messageMatchMap.value[Number(conversation.id)] || []).length
}

/** HTML 转义，避免内容注入 */
const escapeHtml = (text: string) =>
  (text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** 关键词高亮 */
const highlightKeyword = (text: string) => {
  const keyword = searchName.value.trim()
  const safe = escapeHtml(text)
  if (!keyword) {
    return safe
  }
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return safe.replace(new RegExp(escaped, 'gi'), (m) => `<mark class="ai-search-mark">${m}</mark>`)
}

/** 截取命中位置附近的片段 */
const buildSnippet = (content: string, len = 36) => {
  const keyword = searchName.value.trim()
  const text = (content || '').replace(/\s+/g, ' ')
  if (!keyword) {
    return text.length > len ? `${text.slice(0, len)}…` : text
  }
  const idx = text.toLowerCase().indexOf(keyword.toLowerCase())
  if (idx < 0) {
    return text.length > len ? `${text.slice(0, len)}…` : text
  }
  const start = Math.max(0, idx - 10)
  const end = Math.min(text.length, idx + keyword.length + len)
  return `${start > 0 ? '…' : ''}${text.slice(start, end)}${end < text.length ? '…' : ''}`
}

/** 点击命中的消息：切换到对应会话 */
const handleMessageMatchClick = (conversationId: number) => {
  handleConversationClick(conversationId)
}

/** 点击对话 */
const handleConversationClick = async (id: number) => {
  // 过滤出选中的对话
  const filterConversation = conversationList.value.filter((item) => {
    return item.id === id
  })
  // 回调 onConversationClick，切换对话
  if (filterConversation[0]) {
    emits('onConversationClick', filterConversation[0])
    activeConversationId.value = id
  }
}

/** 获取对话列表 */
const getChatConversationList = async () => {
  try {
    // 加载中
    loadingTime.value = setTimeout(() => {
      loading.value = true
    }, 50)

    // 1.1 获取 对话数据
    conversationList.value = await ChatConversationApi.getChatConversationMyList()
    // 1.2 排序
    conversationList.value.sort((a, b) => {
      return Number(b.createTime) - Number(a.createTime)
    })
    // 1.3 没有任何对话情况
    if (conversationList.value.length === 0) {
      activeConversationId.value = null
      conversationMap.value = {}
      return
    }

    // 2. 对话根据时间分组(置顶、今天、一天前、三天前、七天前、30 天前)
    conversationMap.value = await getConversationGroupByCreateTime(conversationList.value)
  } finally {
    // 清理定时器
    if (loadingTime.value) {
      clearTimeout(loadingTime.value)
    }
    // 加载完成
    loading.value = false
  }
}

/** 按照 creteTime 创建时间，进行分组 */
const getConversationGroupByCreateTime = async (list: ChatConversationVO[]) => {
  // 排序、指定、时间分组(今天、一天前、三天前、七天前、30天前)
  // noinspection NonAsciiCharacters
  const groupMap = {
    置顶: [] as ChatConversationVO[],
    今天: [] as ChatConversationVO[],
    一天前: [] as ChatConversationVO[],
    三天前: [] as ChatConversationVO[],
    七天前: [] as ChatConversationVO[],
    三十天前: [] as ChatConversationVO[]
  }
  // 当前时间的时间戳
  const now = Date.now()
  // 定义时间间隔常量（单位：毫秒）
  const oneDay = 24 * 60 * 60 * 1000
  const threeDays = 3 * oneDay
  const sevenDays = 7 * oneDay
  const thirtyDays = 30 * oneDay
  for (const conversation of list) {
    // 置顶
    if (conversation.pinned) {
      groupMap['置顶'].push(conversation)
      continue
    }
    // 计算时间差（单位：毫秒）
    const diff = now - Number(conversation.createTime)
    // 根据时间间隔判断
    if (diff < oneDay) {
      groupMap['今天'].push(conversation)
    } else if (diff < threeDays) {
      groupMap['一天前'].push(conversation)
    } else if (diff < sevenDays) {
      groupMap['三天前'].push(conversation)
    } else if (diff < thirtyDays) {
      groupMap['七天前'].push(conversation)
    } else {
      groupMap['三十天前'].push(conversation)
    }
  }
  return groupMap
}

/** 新建对话 */
const createConversation = async () => {
  // 0. 当前会话还是空白（没有任何消息）时，直接复用，避免堆出多个空白会话
  if (props.activeId && props.activeMessageCount === 0) {
    return
  }
  // 1. 新建对话：默认角色由后端解析（L211：前端不再写死 roleId）
  let conversationId: number
  let defaultRole: { roleId?: number; roleName?: string } | null = null
  try {
    defaultRole = await ChatConversationApi.getDefaultChatRole()
  } catch (e: any) {
    // 解析失败 ≠ 未配置：如实透传后端原因，不再套「未完成初始化」的假象文案
    message.warning(`无法获取默认聊天角色：${e?.msg || e?.message || '未知原因'}`)
    return
  }
  if (!defaultRole?.roleId) {
    message.warning(
      '当前租户没有可用的聊天角色。请管理员在「AI 控制台 / 聊天角色」中启用一个公开角色（并绑定模型）后再试。'
    )
    return
  }
  try {
    conversationId = await ChatConversationApi.createChatConversationMy({
      roleId: defaultRole.roleId
    } as unknown as ChatConversationVO)
  } catch (e: any) {
    // L211：后端真实错误码/消息透传，不吞成"未初始化"
    message.warning(`创建会话失败：${e?.msg || e?.message || '未知原因'}`)
    return
  }
  // 2. 获取对话内容
  await getChatConversationList()
  // 3. 选中对话
  await handleConversationClick(conversationId)
  // 4. 回调
  emits('onConversationCreate')
}

/** 修改对话的标题 */
const updateConversationTitle = async (conversation: ChatConversationVO) => {
  // 1. 二次确认
  const { value } = await ElMessageBox.prompt('修改标题', {
    inputPattern: /^[\s\S]*.*\S[\s\S]*$/, // 判断非空，且非空格
    inputErrorMessage: '标题不能为空',
    inputValue: conversation.title
  })
  // 2. 发起修改
  await ChatConversationApi.updateChatConversationMy({
    id: conversation.id,
    title: value
  } as ChatConversationVO)
  message.success('重命名成功')
  // 3. 刷新列表
  await getChatConversationList()
  // 4. 过滤当前切换的
  const filterConversationList = conversationList.value.filter((item) => {
    return item.id === conversation.id
  })
  if (filterConversationList.length > 0) {
    // tip：避免切换对话
    if (activeConversationId.value === filterConversationList[0].id) {
      emits('onConversationClick', filterConversationList[0])
    }
  }
}

/** 删除聊天对话 */
const deleteChatConversation = async (conversation: ChatConversationVO) => {
  try {
    // 删除的二次确认
    await message.delConfirm(`是否确认删除对话 - ${conversation.title}?`)
    // 发起删除
    await ChatConversationApi.deleteChatConversationMy(conversation.id)
    message.success('对话已删除')
    // 刷新列表
    await getChatConversationList()
    // 回调
    emits('onConversationDelete', conversation)
  } catch {}
}


/** 对话置顶 */
const handleTop = async (conversation: ChatConversationVO) => {
  // 更新对话置顶
  conversation.pinned = !conversation.pinned
  await ChatConversationApi.updateChatConversationMy(conversation)
  // 刷新对话
  await getChatConversationList()
}

/** 监听选中的对话 */
const { activeId } = toRefs(props)
watch(activeId, async (newValue, _oldValue) => {
  activeConversationId.value = newValue ? Number(newValue) : null
})

// 定义 public 方法
defineExpose({ createConversation })

/** 初始化 */
onMounted(async () => {
  // 获取 对话列表
  await getChatConversationList()
  // 默认选中
  if (props.activeId) {
    activeConversationId.value = Number(props.activeId)
  } else {
    // 首次默认选中第一个
    if (conversationList.value.length) {
      activeConversationId.value = conversationList.value[0].id
      // 回调 onConversationClick
      await emits('onConversationClick', conversationList.value[0])
    }
  }
})
</script>

<style scoped>
/* 搜索命中的对话内容片段 */
.ai-search-snippets {
  margin: 2px 4px 4px 34px;
  padding-left: 6px;
  border-left: 2px solid var(--el-color-primary-light-7);
}

.ai-search-snippet {
  display: flex;
  align-items: flex-start;
  gap: 4px;
  padding: 2px 4px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  line-height: 1.5;
  color: var(--el-text-color-secondary);
}

.ai-search-snippet:hover {
  background-color: var(--el-color-primary-light-9);
  color: var(--el-text-color-primary);
}

.ai-search-snippet__icon {
  margin-top: 2px;
  flex: none;
  color: var(--el-text-color-placeholder);
}

.ai-search-snippet__text {
  flex: 1;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  word-break: break-all;
}

/* 关键词高亮 */
:deep(.ai-search-mark) {
  background-color: var(--el-color-warning-light-5);
  color: var(--el-color-warning-dark-2);
  border-radius: 2px;
  padding: 0 1px;
}
</style>
