<template>
  <div
    v-if="items.length >= 2"
    class="ai-outline"
    :class="{ 'is-expanded': hovered }"
    @mouseenter="hovered = true"
    @mouseleave="hovered = false"
  >
    <!-- 收起态：只显示一条条「刻度」，当前阅读位置加深加粗 -->
    <div v-show="!hovered" class="ai-outline__rail">
      <span
        v-for="item in items"
        :key="item.id"
        class="ai-outline__tick"
        :class="{ 'is-active': item.id === activeId }"
        :title="item.text"
        @click="scrollToItem(item)"
      />
    </div>

    <!-- 展开态：显示完整提问列表，当前条目加粗 + 右侧短横线 -->
    <div v-show="hovered" class="ai-outline__list" ref="listRef">
      <div
        v-for="item in items"
        :key="item.id"
        class="ai-outline__item"
        :class="{ 'is-active': item.id === activeId }"
        @click="scrollToItem(item)"
      >
        <span class="ai-outline__text">{{ item.text }}</span>
        <span class="ai-outline__dash" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { PropType } from 'vue'
import type { ChatMessageVO } from '@/api/ai/chat/message'

defineOptions({ name: 'ConversationOutline' })

type ContainerGetter = () => HTMLElement | undefined

const props = defineProps({
  // 当前会话的消息列表
  messages: {
    type: Array as PropType<ChatMessageVO[]>,
    required: true
  },
  // 获取消息滚动容器的方法
  getContainer: {
    type: Function as PropType<ContainerGetter>,
    required: true
  }
})

/** 鼠标悬停时展开完整列表 */
const hovered = ref(false)
const listRef = ref<HTMLElement>()
const activeId = ref<number>(-1)

/** 只取「我」的提问，作为大纲条目 */
const items = computed(() =>
  props.messages
    .filter((item) => item.type === 'user' && Number(item.id) > 0 && (item.content || '').trim())
    .map((item) => ({
      id: Number(item.id),
      text: (item.content || '').replace(/\s+/g, ' ').trim()
    }))
)

let container: HTMLElement | null = null

/** 滚动时高亮当前看到的问题 */
const syncActive = () => {
  if (!container || items.value.length === 0) {
    return
  }
  const containerTop = container.getBoundingClientRect().top
  let current = items.value[0].id
  for (const item of items.value) {
    const el = document.getElementById(`ai-msg-${item.id}`)
    if (!el) {
      continue
    }
    if (el.getBoundingClientRect().top - containerTop <= 90) {
      current = item.id
    }
  }
  activeId.value = current
}

/** 点击定位到对应问题 */
const scrollToItem = (item: { id: number; text: string }) => {
  const el = document.getElementById(`ai-msg-${item.id}`)
  const c = props.getContainer()
  if (!el || !c) {
    return
  }
  const offset =
    el.getBoundingClientRect().top - c.getBoundingClientRect().top + c.scrollTop - 16
  c.scrollTo({ top: Math.max(offset, 0), behavior: 'smooth' })
  activeId.value = item.id
  // 短暂高亮该条消息，方便定位
  el.classList.add('ai-msg-flash')
  window.setTimeout(() => el.classList.remove('ai-msg-flash'), 1200)
}

onMounted(() => {
  container = props.getContainer() || null
  container?.addEventListener('scroll', syncActive, { passive: true })
  syncActive()
})

onBeforeUnmount(() => {
  container?.removeEventListener('scroll', syncActive)
})

// 消息数量变化（新提问）后刷新高亮
watch(
  () => items.value.length,
  () => nextTick(syncActive)
)
</script>

<style lang="scss" scoped>
.ai-outline {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 6;
  display: flex;
  flex-direction: column;
  /* 收起态：一条细窄的刻度条 */
  width: 26px;
  max-height: 66%;
  padding: 6px 0;
  border-radius: 10px;
  overflow: hidden;
  transition:
    width 0.18s ease,
    background-color 0.18s ease,
    box-shadow 0.18s ease;

  &.is-expanded {
    width: 224px;
    padding: 6px 4px;
    background: rgba(255, 255, 255, 0.95);
    border: 1px solid var(--el-border-color-lighter);
    box-shadow: 0 6px 22px rgba(0, 0, 0, 0.1);
    backdrop-filter: blur(6px);
  }

  /* ---------- 收起态刻度 ---------- */
  &__rail {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 9px;
    overflow-y: auto;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      width: 0;
    }
  }

  &__tick {
    flex: none;
    width: 14px;
    height: 2px;
    border-radius: 1px;
    background: var(--el-border-color-darker);
    opacity: 0.55;
    cursor: pointer;
    transition:
      width 0.15s ease,
      height 0.15s ease,
      opacity 0.15s ease,
      background-color 0.15s ease;

    &:hover {
      opacity: 0.9;
      width: 18px;
    }

    &.is-active {
      width: 20px;
      height: 3px;
      opacity: 1;
      background: var(--el-text-color-primary);
    }
  }

  /* ---------- 展开态列表 ---------- */
  &__list {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 2px 4px;
  }

  &__item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 3px 4px;
    border-radius: 5px;
    cursor: pointer;
    color: var(--el-text-color-secondary);
    font-size: 12px;
    line-height: 1.5;
    white-space: nowrap;

    &:hover {
      background: var(--el-fill-color-light);
      color: var(--el-text-color-primary);
    }

    &.is-active {
      color: var(--el-text-color-primary);
      font-weight: 600;
    }
  }

  &__text {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__dash {
    flex: none;
    width: 10px;
    height: 1px;
    background: var(--el-border-color-darker);
    opacity: 0.6;
    transition:
      width 0.15s ease,
      height 0.15s ease,
      opacity 0.15s ease,
      background-color 0.15s ease;
  }

  &__item.is-active &__dash {
    width: 16px;
    height: 2px;
    opacity: 1;
    background: var(--el-text-color-primary);
  }
}
</style>

<style lang="scss">
/* 定位到某条消息时的闪烁高亮 */
.ai-msg-flash {
  animation: aiMsgFlash 1.2s ease;
}

@keyframes aiMsgFlash {
  0% {
    background-color: rgba(64, 158, 255, 0.16);
    border-radius: 8px;
  }
  100% {
    background-color: transparent;
  }
}
</style>
