<template>
  <Error type="500" @error-click="push(ROUTE_PATH.ROOT)" />
</template>
<script lang="ts" setup>
import { ROUTE_PATH } from '@/router/pathConstants'
defineOptions({ name: 'Error500' })
const { push } = useRouter()
</script>
