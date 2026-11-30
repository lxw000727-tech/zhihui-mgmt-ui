<script lang="ts" setup>
import type { ApTimelineItem } from './types'

/**
 * 详情时间线（03 §C8）：轴线发丝线、节点圆点语义色、时间戳次级灰；内容卡不嵌套
 */

defineOptions({ name: 'ApTimeline' })

withDefaults(defineProps<{ items: ApTimelineItem[] }>(), {})
</script>

<template>
  <div class="ap-timeline">
    <div v-for="(item, idx) in items" :key="idx" class="ap-timeline__item">
      <div class="ap-timeline__axis">
        <span class="ap-timeline__dot" :class="`is-${item.status || 'done'}`"></span>
      </div>
      <div class="ap-timeline__body">
        <div class="ap-timeline__head">
          <span class="ap-timeline__title">{{ item.title }}</span>
          <span v-if="item.time" class="ap-timeline__time">{{ item.time }}</span>
        </div>
        <div v-if="item.description" class="ap-timeline__desc">{{ item.description }}</div>
      </div>
    </div>
  </div>
</template>
