<template>
  <Error @error-click="push(ROUTE_PATH.ROOT)" />
</template>
<script lang="ts" setup>
import { ROUTE_PATH } from '@/router/pathConstants'
defineOptions({ name: 'Error404' })
const { push } = useRouter()
</script>
