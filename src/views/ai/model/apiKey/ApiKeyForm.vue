<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      v-loading="formLoading"
    >
      <el-form-item label="所属平台" prop="platform">
        <el-select v-model="formData.platform" placeholder="请输入平台" clearable>
          <el-option
            v-for="dict in getStrDictOptions(DICT_TYPE.AI_PLATFORM)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入名称" />
      </el-form-item>
      <el-form-item label="密钥" prop="apiKey">
        <el-input
          v-model="formData.apiKey"
          :type="apiKeyInputType"
          placeholder="请输入密钥"
        >
          <template #suffix>
            <el-icon class="cursor-pointer" @click="handleToggleApiKey">
              <View v-if="apiKeyVisible" />
              <Hide v-else />
            </el-icon>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item label="自定义 API URL" prop="url">
        <el-input v-model="formData.url" placeholder="请输入自定义 API URL" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="dict.value"
            :value="dict.value"
          >
            {{ dict.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE, getStrDictOptions } from '@/utils/dict'
import { ApiKeyApi, ApiKeyVO } from '@/api/ai/model/apiKey'
import { CommonStatusEnum } from '@/utils/constants'
import { Hide, View } from '@element-plus/icons-vue'

/** AI API 密钥 表单 */
defineOptions({ name: 'ApiKeyForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref<Partial<ApiKeyVO>>({
  id: undefined,
  name: undefined,
  apiKey: undefined,
  platform: undefined,
  url: undefined,
  status: CommonStatusEnum.ENABLE
})
const formRules = reactive({
  name: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
  apiKey: [{ required: true, message: '密钥不能为空', trigger: 'blur' }],
  platform: [{ required: true, message: '平台不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

// 密钥眼睛显隐：编辑态用掩码/明文两套本地值，提交时防止误覆盖
const apiKeyVisible = ref(false)
const maskValue = ref('')
const revealedValue = ref('')
const plaintextLoading = ref(false)
const apiKeyInputType = computed(() =>
  formType.value === 'update' ? 'text' : apiKeyVisible.value ? 'text' : 'password'
)

const resetApiKeyState = () => {
  apiKeyVisible.value = false
  maskValue.value = ''
  revealedValue.value = ''
  plaintextLoading.value = false
}

/** 眼睛：新增态只切显隐；编辑态按需拉明文，收起时未改动则回掩码 */
const handleToggleApiKey = async () => {
  if (formType.value !== 'update') {
    apiKeyVisible.value = !apiKeyVisible.value
    return
  }
  if (plaintextLoading.value) {
    return
  }
  if (!apiKeyVisible.value) {
    const current = formData.value.apiKey
    const isMask = current === maskValue.value
    const isUntouchedRevealed = !!revealedValue.value && current === revealedValue.value
    // 用户已改过明文：只切图标，保留输入，不再拉取覆盖
    if (!isMask && !isUntouchedRevealed) {
      apiKeyVisible.value = true
      return
    }
    // 从掩码态重新拉取（可能已被他人轮换），失败交给全局错误提示
    if (isMask || !revealedValue.value) {
      if (!formData.value.id) {
        return
      }
      plaintextLoading.value = true
      try {
        revealedValue.value = (await ApiKeyApi.getApiKeyPlaintext(formData.value.id)) || ''
      } catch {
        return
      } finally {
        plaintextLoading.value = false
      }
    }
    formData.value.apiKey = revealedValue.value
    apiKeyVisible.value = true
  } else {
    // 未改动明文才回落掩码；用户改过则保留其输入
    if (formData.value.apiKey === revealedValue.value) {
      formData.value.apiKey = maskValue.value
    }
    apiKeyVisible.value = false
  }
}

watch(dialogVisible, (visible) => {
  if (!visible) {
    resetApiKeyState()
  }
})

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await ApiKeyApi.getApiKey(id)
      maskValue.value = formData.value.apiKey || ''
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate()
  // 提交请求
  formLoading.value = true
  try {
    // 编辑态：掩码或未改动的明文都按掩码提交，避免把查看到的旧 key 写回
    let submitKey = formData.value.apiKey
    if (
      formType.value === 'update' &&
      (submitKey === maskValue.value ||
        (revealedValue.value !== '' && submitKey === revealedValue.value))
    ) {
      submitKey = maskValue.value
    }
    const data = { ...formData.value, apiKey: submitKey } as unknown as ApiKeyVO
    if (formType.value === 'create') {
      await ApiKeyApi.createApiKey(data)
      message.success(t('common.createSuccess'))
    } else {
      await ApiKeyApi.updateApiKey(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  resetApiKeyState()
  formData.value = {
    id: undefined,
    name: undefined,
    apiKey: undefined,
    platform: undefined,
    url: undefined,
    status: CommonStatusEnum.ENABLE
  }
  formRef.value?.resetFields()
}
</script>
