<template>
  <div
    class="ai-float-ball"
    :class="{ 'is-dragging': draggingBall }"
    :style="{ left: `${ball.x}px`, top: `${ball.y}px` }"
    @pointerdown="onBallPointerDown"
  >
    <el-tooltip content="小普智询（可拖动）" placement="left" :show-after="150">
      <div class="ai-float-ball__btn">
        <Icon icon="ep:chat-dot-round" :size="26" color="#ffffff" />
      </div>
    </el-tooltip>
  </div>

  <!-- 悬浮面板：可拖动、可缩放 -->
  <teleport to="body">
    <div v-if="visible" class="ai-float-panel" :style="panelStyle">
      <!-- 顶部标题栏：按住可拖动 -->
      <div class="ai-float-panel__header" @pointerdown="onHeaderPointerDown">
        <div class="ai-float-panel__title">
          <Icon icon="ep:chat-dot-round" :size="16" />
          <span>小普智询</span>
        </div>
        <div class="ai-float-panel__actions" @pointerdown.stop>
          <el-tooltip content="最大化 / 还原窗口" placement="bottom" :show-after="150">
            <el-button link @click="toggleMaximize">
              <Icon :icon="isMaximized ? 'ep:copy-document' : 'ep:full-screen'" :size="17" />
            </el-button>
          </el-tooltip>
          <el-tooltip content="恢复默认大小" placement="bottom" :show-after="150">
            <el-button link @click="resetPanel">
              <Icon icon="ep:refresh-left" :size="17" />
            </el-button>
          </el-tooltip>
          <el-tooltip content="关闭窗口" placement="bottom" :show-after="150">
            <el-button link @click="visible = false">
              <Icon icon="ep:close" :size="17" />
            </el-button>
          </el-tooltip>
        </div>
      </div>

      <!-- 缩放热区：左边缘 / 底边缘 / 左下角 -->
      <div
        class="ai-float-panel__resize ai-float-panel__resize--left"
        @pointerdown.stop="onResizeStart($event, 'left')"
      ></div>
      <div
        class="ai-float-panel__resize ai-float-panel__resize--bottom"
        @pointerdown.stop="onResizeStart($event, 'bottom')"
      ></div>
      <div
        class="ai-float-panel__resize ai-float-panel__resize--corner"
        @pointerdown.stop="onResizeStart($event, 'corner')"
      ></div>

      <div class="ai-float-panel__body">
        <AiChat v-if="visible" />
      </div>
    </div>
  </teleport>
</template>

<script setup lang="ts">
import AiChat from '@/views/ai/chat/index/index.vue'

defineOptions({ name: 'AiFloatBall' })

const visible = ref(false)
const draggingBall = ref(false)
const isMaximized = ref(false)

/** 悬浮球尺寸与边距 */
const BALL = 56
const MARGIN = 12

/** 面板尺寸约束 */
const PANEL_MIN_WIDTH = 520
const PANEL_MIN_HEIGHT = 460
const PANEL_DEFAULT_WIDTH = 1100
const PANEL_DEFAULT_HEIGHT = 780

const BALL_STORAGE_KEY = 'ai-float-ball-pos'
const PANEL_STORAGE_KEY = 'ai-float-panel-rect'
const MAXIMIZED_STORAGE_KEY = 'ai-float-panel-maximized'

/** 悬浮球位置 */
const ball = ref({ x: 0, y: 0 })

/** 面板位置与尺寸 */
const panel = ref({ x: 0, y: 0, w: PANEL_DEFAULT_WIDTH, h: PANEL_DEFAULT_HEIGHT })

/** 最大化前的面板状态，用于还原 */
let beforeMaximize: { x: number; y: number; w: number; h: number } | null = null

const panelStyle = computed(() => {
  if (isMaximized.value) {
    return { left: '0px', top: '0px', width: '100vw', height: '100vh', borderRadius: '0' }
  }
  return {
    left: `${panel.value.x}px`,
    top: `${panel.value.y}px`,
    width: `${panel.value.w}px`,
    height: `${panel.value.h}px`
  }
})

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max))

/** 让面板始终落在可视区域内 */
const clampPanel = () => {
  const maxW = window.innerWidth - MARGIN * 2
  const maxH = window.innerHeight - MARGIN * 2
  panel.value.w = clamp(panel.value.w, Math.min(PANEL_MIN_WIDTH, maxW), maxW)
  panel.value.h = clamp(panel.value.h, Math.min(PANEL_MIN_HEIGHT, maxH), maxH)
  panel.value.x = clamp(panel.value.x, MARGIN, window.innerWidth - panel.value.w - MARGIN)
  panel.value.y = clamp(panel.value.y, MARGIN, window.innerHeight - panel.value.h - MARGIN)
}

/** 计算默认面板位置：右下角 */
const defaultPanelRect = () => {
  const w = Math.min(PANEL_DEFAULT_WIDTH, window.innerWidth - MARGIN * 2)
  const h = Math.min(PANEL_DEFAULT_HEIGHT, window.innerHeight - MARGIN * 2)
  return {
    w,
    h,
    x: Math.max(MARGIN, window.innerWidth - w - 28),
    y: Math.max(MARGIN, window.innerHeight - h - 28)
  }
}

/** 恢复悬浮球位置，默认右下角 */
const restoreBallPos = () => {
  let saved: { x: number; y: number } | null = null
  try {
    const raw = localStorage.getItem(BALL_STORAGE_KEY)
    if (raw) saved = JSON.parse(raw)
  } catch {}
  if (saved && typeof saved.x === 'number' && typeof saved.y === 'number') {
    ball.value = {
      x: clamp(saved.x, MARGIN, window.innerWidth - BALL - MARGIN),
      y: clamp(saved.y, MARGIN, window.innerHeight - BALL - MARGIN)
    }
  } else {
    ball.value = {
      x: window.innerWidth - BALL - 28,
      y: window.innerHeight - BALL - 96
    }
  }
}

/** 恢复面板位置与尺寸 */
const restorePanelRect = () => {
  let saved: { x: number; y: number; w: number; h: number } | null = null
  try {
    const raw = localStorage.getItem(PANEL_STORAGE_KEY)
    if (raw) saved = JSON.parse(raw)
  } catch {}
  panel.value = saved && typeof saved.w === 'number' ? { ...saved } : defaultPanelRect()
  clampPanel()
  isMaximized.value = localStorage.getItem(MAXIMIZED_STORAGE_KEY) === '1'
}

const savePanelRect = () => {
  try {
    localStorage.setItem(PANEL_STORAGE_KEY, JSON.stringify(panel.value))
    localStorage.setItem(MAXIMIZED_STORAGE_KEY, isMaximized.value ? '1' : '0')
  } catch {}
}

/** ------- 悬浮球拖拽 ------- */
let ballStartPointer = { x: 0, y: 0 }
let ballStartPos = { x: 0, y: 0 }
let ballMoved = false

const onBallPointerDown = (e: PointerEvent) => {
  if (e.button !== 0 && e.pointerType === 'mouse') return
  draggingBall.value = true
  ballMoved = false
  ballStartPointer = { x: e.clientX, y: e.clientY }
  ballStartPos = { ...ball.value }
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  window.addEventListener('pointermove', onBallPointerMove)
  window.addEventListener('pointerup', onBallPointerUp, { once: true })
}

const onBallPointerMove = (e: PointerEvent) => {
  const dx = e.clientX - ballStartPointer.x
  const dy = e.clientY - ballStartPointer.y
  if (Math.abs(dx) > 4 || Math.abs(dy) > 4) ballMoved = true
  ball.value = {
    x: clamp(ballStartPos.x + dx, MARGIN, window.innerWidth - BALL - MARGIN),
    y: clamp(ballStartPos.y + dy, MARGIN, window.innerHeight - BALL - MARGIN)
  }
}

const onBallPointerUp = () => {
  window.removeEventListener('pointermove', onBallPointerMove)
  draggingBall.value = false
  if (!ballMoved) {
    visible.value = true
  } else {
    try {
      localStorage.setItem(BALL_STORAGE_KEY, JSON.stringify(ball.value))
    } catch {}
  }
}

/** ------- 面板拖动（标题栏） ------- */
let dragStartPointer = { x: 0, y: 0 }
let dragStartRect = { x: 0, y: 0 }

const onHeaderPointerDown = (e: PointerEvent) => {
  if (e.button !== 0 && e.pointerType === 'mouse') return
  if (isMaximized.value) return
  // 点在操作按钮区域时，不触发窗口拖动（否则指针捕获会吞掉按钮的 click）
  if ((e.target as HTMLElement)?.closest('.ai-float-panel__actions')) return
  dragStartPointer = { x: e.clientX, y: e.clientY }
  dragStartRect = { x: panel.value.x, y: panel.value.y }
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  window.addEventListener('pointermove', onHeaderPointerMove)
  window.addEventListener('pointerup', onHeaderPointerUp, { once: true })
}

const onHeaderPointerMove = (e: PointerEvent) => {
  const dx = e.clientX - dragStartPointer.x
  const dy = e.clientY - dragStartPointer.y
  panel.value.x = clamp(dragStartRect.x + dx, MARGIN, window.innerWidth - panel.value.w - MARGIN)
  panel.value.y = clamp(dragStartRect.y + dy, MARGIN, window.innerHeight - panel.value.h - MARGIN)
}

const onHeaderPointerUp = () => {
  window.removeEventListener('pointermove', onHeaderPointerMove)
  savePanelRect()
}

/** ------- 面板缩放 ------- */
let resizeStartPointer = { x: 0, y: 0 }
let resizeStartRect = { x: 0, y: 0, w: 0, h: 0 }
let resizeMode: 'left' | 'bottom' | 'corner' = 'corner'

const onResizeStart = (e: PointerEvent, mode: 'left' | 'bottom' | 'corner') => {
  if (isMaximized.value) return
  resizeMode = mode
  resizeStartPointer = { x: e.clientX, y: e.clientY }
  resizeStartRect = { ...panel.value }
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  window.addEventListener('pointermove', onResizeMove)
  window.addEventListener('pointerup', onResizeEnd, { once: true })
}

const onResizeMove = (e: PointerEvent) => {
  const dx = e.clientX - resizeStartPointer.x
  const dy = e.clientY - resizeStartPointer.y
  const maxH = window.innerHeight - MARGIN * 2
  if (resizeMode === 'left' || resizeMode === 'corner') {
    // 右边缘固定，拖动左边界改变宽度
    const right = resizeStartRect.x + resizeStartRect.w
    const nextW = clamp(resizeStartRect.w - dx, PANEL_MIN_WIDTH, right - MARGIN)
    panel.value.w = nextW
    panel.value.x = right - nextW
  }
  if (resizeMode === 'bottom' || resizeMode === 'corner') {
    panel.value.h = clamp(resizeStartRect.h + dy, PANEL_MIN_HEIGHT, maxH)
  }
}

const onResizeEnd = () => {
  window.removeEventListener('pointermove', onResizeMove)
  savePanelRect()
}

/** 最大化 / 还原 */
const toggleMaximize = () => {
  if (!isMaximized.value) {
    beforeMaximize = { ...panel.value }
    isMaximized.value = true
  } else {
    isMaximized.value = false
    if (beforeMaximize) {
      panel.value = { ...beforeMaximize }
      clampPanel()
    }
  }
  savePanelRect()
}

/** 恢复默认大小与位置 */
const resetPanel = () => {
  isMaximized.value = false
  beforeMaximize = null
  panel.value = defaultPanelRect()
  savePanelRect()
}

const onResize = () => {
  ball.value = {
    x: clamp(ball.value.x, MARGIN, window.innerWidth - BALL - MARGIN),
    y: clamp(ball.value.y, MARGIN, window.innerHeight - BALL - MARGIN)
  }
  if (!isMaximized.value) {
    clampPanel()
  }
}

/** 点击浮窗与悬浮球以外的任意位置时，关闭会话窗口 */
const onClickOutside = (e: PointerEvent) => {
  if (!visible.value) {
    return
  }
  const target = e.target as HTMLElement
  // 浮窗本体、悬浮球不关闭
  if (target.closest('.ai-float-panel') || target.closest('.ai-float-ball')) {
    return
  }
  // Element Plus 弹层（下拉选项、确认框、消息提示）不算外部，避免误关
  if (target.closest('.el-popper') || target.closest('.el-overlay') || target.closest('.el-message-box')) {
    return
  }
  visible.value = false
}

onMounted(() => {
  restoreBallPos()
  restorePanelRect()
  window.addEventListener('resize', onResize)
  document.addEventListener('pointerdown', onClickOutside, true)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  document.removeEventListener('pointerdown', onClickOutside, true)
  window.removeEventListener('pointermove', onBallPointerMove)
  window.removeEventListener('pointermove', onHeaderPointerMove)
  window.removeEventListener('pointermove', onResizeMove)
})
</script>

<style lang="scss" scoped>
.ai-float-ball {
  position: fixed;
  left: 0;
  top: 0;
  width: 56px;
  height: 56px;
  z-index: 1998;
  touch-action: none;

  &__btn {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--el-color-primary);
    cursor: grab;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18);
    transition: box-shadow 0.18s ease;

    &:hover {
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.24);
    }
  }

  &.is-dragging &__btn {
    cursor: grabbing;
    transition: none;
    transform: none;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
  }
}
</style>

<style lang="scss">
.ai-float-panel {
  position: fixed;
  z-index: 1999;
  display: flex;
  flex-direction: column;
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color-light);
  border-radius: 10px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.18);
  overflow: hidden;

  &__header {
    flex: none;
    height: 48px;
    padding: 0 10px 0 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: var(--el-bg-color-page);
    border-bottom: 1px solid var(--el-border-color-light);
    cursor: move;
    user-select: none;
    touch-action: none;
  }

  &__title {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  &__actions {
    display: flex;
    align-items: center;
    gap: 6px;

    .el-button {
      width: 30px;
      height: 30px;
      border-radius: 9px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--el-text-color-regular);
      transition:
        background-color 0.18s ease,
        color 0.18s ease;

      &:hover {
        background: rgba(0, 0, 0, 0.07);
        color: var(--el-text-color-primary);
      }
    }
  }

  &__body {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow: hidden;
  }

  &__resize {
    position: absolute;
    z-index: 10;
    touch-action: none;

    &--left {
      left: 0;
      top: 44px;
      bottom: 0;
      width: 6px;
      cursor: ew-resize;
    }

    &--bottom {
      left: 0;
      right: 0;
      bottom: 0;
      height: 6px;
      cursor: ns-resize;
    }

    &--corner {
      left: 0;
      bottom: 0;
      width: 14px;
      height: 14px;
      cursor: nesw-resize;
      background: linear-gradient(
        45deg,
        transparent 0 45%,
        var(--el-border-color) 45% 55%,
        transparent 55% 100%
      );
    }
  }
}
</style>
