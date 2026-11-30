<template>
  <Error type="403" @error-click="push(ROUTE_PATH.ROOT)" />
</template>
<script lang="ts" setup>
import { ROUTE_PATH } from '@/router/pathConstants'
defineOptions({ name: 'Error403' })

const { push } = useRouter()
</script>
