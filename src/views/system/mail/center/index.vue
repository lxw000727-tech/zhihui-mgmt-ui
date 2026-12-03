<template>
  <ContentWrap>
    <!-- 顶部操作 -->
    <div class="mb-10px flex items-center justify-between">
      <el-radio-group v-model="activeTab" @change="onTabChange">
        <el-radio-button value="inbox">收件箱</el-radio-button>
        <el-radio-button value="sent">已发送</el-radio-button>
        <el-radio-button value="draft">草稿箱</el-radio-button>
      </el-radio-group>
      <el-button v-hasPermi="['system:mail:create']" type="primary" plain @click="openCompose()">
        <Icon icon="ep:plus" class="mr-3px" /> 写邮件
      </el-button>
    </div>

    <!-- 类型筛选 -->
    <el-radio-group v-model="queryType" size="small" class="mb-10px" @change="getList">
      <el-radio-button :value="undefined">全部</el-radio-button>
      <el-radio-button :value="1">邮件</el-radio-button>
      <el-radio-button :value="2">公告</el-radio-button>
      <el-radio-button :value="3">文档/材料</el-radio-button>
      <el-radio-button :value="4">报表</el-radio-button>
    </el-radio-group>

    <!-- 列表 -->
    <el-table v-loading="loading" :data="list" stripe>
      <el-table-column label="类型" width="90" align="center">
        <template #default="{ row }">
          <el-tag :type="typeTag(row.type)" effect="light">{{ row.typeName }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="主题" min-width="260">
        <template #default="{ row }">
          <el-link type="primary" @click="openDetail(row)">
            <el-badge v-if="activeTab === 'inbox' && !row.readFlag" is-dot class="mr-5px">
              {{ row.subject }}
            </el-badge>
            <span v-else>{{ row.subject }}</span>
          </el-link>
        </template>
      </el-table-column>
      <el-table-column :label="activeTab === 'inbox' ? '发件人' : '收件人数'" width="120">
        <template #default="{ row }">
          <span v-if="activeTab === 'inbox'">{{ row.senderName }}</span>
          <span v-else>
            {{ row.totalRecipients || row.recipientCount || 0 }} 人
            <template v-if="activeTab === 'sent' && row.totalRecipients">
              （已读 {{ row.readCount || 0 }}）
            </template>
          </span>
        </template>
      </el-table-column>
      <el-table-column label="时间" width="170">
        <template #default="{ row }">
          {{ formatDate(row.sendTime || row.createTime) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180" align="center">
        <template #default="{ row }">
          <el-button link type="primary" @click="openDetail(row)">查看</el-button>
          <el-button
            v-if="activeTab !== 'sent'"
            link
            type="primary"
            v-hasPermi="['system:mail:create']"
            @click="openCompose(row)"
          >
            转发
          </el-button>
          <el-button
            link
            type="danger"
            v-hasPermi="['system:mail:delete']"
            @click="handleDelete(row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination
      :total="total"
      v-model:page="pageNo"
      v-model:limit="pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 写邮件 / 转发 -->
  <Dialog v-model="composeVisible" :title="composeTitle" width="780px">
    <el-form ref="formRef" :model="formData" label-width="90px" :rules="rules">
      <el-form-item label="类型" prop="type">
        <el-radio-group v-model="formData.type">
          <el-radio :value="1">邮件</el-radio>
          <el-radio :value="2">公告</el-radio>
          <el-radio :value="3">文档/材料</el-radio>
          <el-radio :value="4">报表</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="主题" prop="subject">
        <el-input v-model="formData.subject" placeholder="请输入主题" maxlength="200" />
      </el-form-item>
      <el-form-item label="正文" prop="content">
        <Editor v-model:modelValue="formData.content" height="220px" />
      </el-form-item>
      <el-form-item label="附件">
        <el-upload
          :action="uploadUrl"
          :headers="uploadHeaders"
          :on-success="onUploadSuccess"
          :file-list="fileList"
          multiple
        >
          <el-button type="primary" plain
            ><Icon icon="ep:upload" class="mr-3px" /> 上传附件</el-button
          >
          <template #tip>
            <div class="el-upload__tip">文档 / 材料 / 报表均可，单个文件不超过 16MB</div>
          </template>
        </el-upload>
      </el-form-item>
      <el-form-item label="收件范围">
        <div class="w-full">
          <el-form-item label="全部管理人员" label-width="110px">
            <el-switch v-model="formData.sendAll" :disabled="!fullScope" />
            <span v-if="!fullScope" class="ml-8px text-12px text-gray-400">
              仅部门经理及以上可发送全员
            </span>
          </el-form-item>
          <el-form-item label="按部门" label-width="110px">
            <el-tree-select
              v-model="formData.deptIds"
              :data="deptTree"
              :props="{ label: 'name', children: 'children' }"
              node-key="id"
              multiple
              check-strictly
              show-checkbox
              placeholder="选择部门（自动包含下级）"
              class="w-full"
              :disabled="!fullScope"
            />
          </el-form-item>
          <el-form-item label="指定人员" label-width="110px">
            <el-select
              v-model="formData.userIds"
              multiple
              filterable
              placeholder="搜索并选择人员"
              class="w-full"
            >
              <el-option
                v-for="u in userOptions"
                :key="u.id"
                :label="`${u.nickname}（${u.deptName || ''}）`"
                :value="u.id"
              />
            </el-select>
          </el-form-item>
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="composeVisible = false">取消</el-button>
      <el-button type="info" plain v-hasPermi="['system:mail:create']" @click="handleSaveDraft">
        存草稿
      </el-button>
      <el-button type="primary" v-hasPermi="['system:mail:send']" @click="handleSend">
        发送
      </el-button>
    </template>
  </Dialog>

  <!-- 详情 -->
  <Dialog v-model="detailVisible" :title="detail?.typeName + '详情'" width="780px">
    <div v-if="detail">
      <h3 class="mb-8px">{{ detail.subject }}</h3>
      <div class="mb-12px text-12px text-gray-500">
        发件人：{{ detail.senderName }} · {{ formatDate(detail.sendTime) }}
        <el-tag v-if="detail.readFlag" size="small" class="ml-8px">已读</el-tag>
      </div>
      <div class="mail-content mb-12px" v-html="detail.content"></div>
      <div v-if="detail.attachments?.length" class="mb-12px">
        <div class="mb-4px font-bold">附件：</div>
        <div v-for="(a, i) in detail.attachments" :key="i">
          <el-link type="primary" :href="a" target="_blank">
            <Icon icon="ep:paperclip" class="mr-2px" />附件{{ Number(i) + 1 }}
          </el-link>
        </div>
      </div>
      <div v-if="detail.receiptList?.length">
        <div class="mb-4px font-bold">
          已读回执：{{ detail.readCount }}/{{ detail.totalRecipients }} 人已读
        </div>
        <el-tag
          v-for="r in detail.receiptList"
          :key="r.name"
          :type="r.readFlag ? 'success' : 'info'"
          class="mr-5px mb-5px"
        >
          {{ r.name }}{{ r.readFlag ? '（已读）' : '（未读）' }}
        </el-tag>
      </div>
    </div>
    <template #footer>
      <el-button
        v-hasPermi="['system:mail:create']"
        type="primary"
        plain
        @click="openCompose(detail)"
      >
        转发
      </el-button>
      <el-button @click="detailVisible = false">关闭</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { MailApi } from '@/api/system/mail'
import { formatDate } from '@/utils/formatTime'
import { getAccessToken } from '@/utils/auth'
import { handleTree } from '@/utils/tree'
import * as DeptApi from '@/api/system/dept'
import * as UserApi from '@/api/system/user'

defineOptions({ name: 'MailCenter' })

const message = useMessage()
const activeTab = ref('inbox')
const queryType = ref<number | undefined>(undefined)
const loading = ref(false)
const list = ref<any[]>([])
const total = ref(0)
const pageNo = ref(1)
const pageSize = ref(10)

// 收件人选择基础数据
const deptTree = ref<any[]>([])
const userOptions = ref<any[]>([])
const fullScope = ref(false)

// 上传
const uploadUrl = import.meta.env.VITE_UPLOAD_URL || '/admin-api/infra/file/upload'
const uploadHeaders = { Authorization: 'Bearer ' + getAccessToken(), 'tenant-id': 1 }
const fileList = ref<any[]>([])
const attachmentUrls = ref<string[]>([])

const composeVisible = ref(false)
const composeTitle = ref('写邮件')
const detailVisible = ref(false)
const detail = ref<any>(null)
const formRef = ref()
const formData = ref({
  id: undefined as number | undefined,
  type: 1,
  subject: '',
  content: '',
  attachments: [] as string[],
  userIds: [] as number[],
  deptIds: [] as number[],
  sendAll: false
})
const rules = {
  type: [{ required: true, message: '类型不能为空', trigger: 'change' }],
  subject: [{ required: true, message: '主题不能为空', trigger: 'blur' }]
}

const typeTag = (type: number) =>
  type === 2 ? 'warning' : type === 3 ? 'success' : type === 4 ? 'danger' : 'primary'

const getList = async () => {
  loading.value = true
  try {
    if (activeTab.value === 'inbox') {
      const data = await MailApi.getInboxPage({
        pageNo: pageNo.value,
        pageSize: pageSize.value,
        type: queryType.value
      })
      list.value = data.list
      total.value = data.total
    } else if (activeTab.value === 'sent') {
      const data = await MailApi.getSentPage({
        pageNo: pageNo.value,
        pageSize: pageSize.value,
        type: queryType.value
      })
      list.value = data.list
      total.value = data.total
    } else {
      // 草稿箱：从已发送里筛 status=0
      const data = await MailApi.getSentPage({
        pageNo: pageNo.value,
        pageSize: pageSize.value,
        type: queryType.value
      })
      list.value = data.list.filter((r: any) => r.status === 0)
      total.value = list.value.length
    }
  } finally {
    loading.value = false
  }
}

const onTabChange = () => {
  pageNo.value = 1
  getList()
}

const openDetail = async (row: any) => {
  detail.value = await MailApi.getDetail(row.id)
  detailVisible.value = true
  if (activeTab.value === 'inbox') getList()
}

const handleDelete = async (row: any) => {
  await message.confirm('确认删除该邮件吗？')
  await MailApi.deleteMail(row.id)
  message.success('已删除')
  getList()
}

/** 打开写邮件（row 传入则为转发） */
const openCompose = async (row?: any) => {
  composeTitle.value = row ? '转发' : '写邮件'
  formData.value = {
    id: undefined,
    type: row?.type || 1,
    subject: row ? 'FWD：' + row.subject : '',
    content: '',
    attachments: [],
    userIds: [],
    deptIds: [],
    sendAll: false
  }
  fileList.value = []
  attachmentUrls.value = []
  if (row) {
    // 转发：拉取原邮件内容
    const d = await MailApi.getDetail(row.id)
    formData.value.type = d.type
    formData.value.subject = 'FWD：' + d.subject
    formData.value.content =
      '<p>---------- 原邮件 ----------</p><p>发件人：' +
      d.senderName +
      ' · ' +
      formatDate(d.sendTime) +
      '</p>' +
      (d.content || '')
    formData.value.attachments = d.attachments || []
    fileList.value = (d.attachments || []).map((a: string, i: number) => ({
      name: '附件' + (i + 1),
      url: a
    }))
    attachmentUrls.value = d.attachments || []
  }
  composeVisible.value = true
}

/** 上传成功 */
const onUploadSuccess = (res: any) => {
  const url = res?.data
  if (url) {
    attachmentUrls.value.push(url)
    formData.value.attachments = attachmentUrls.value
  }
}

/** 存草稿 */
const handleSaveDraft = async () => {
  formData.value.attachments = attachmentUrls.value
  await MailApi.saveDraft({ ...formData.value })
  message.success('草稿已保存')
  composeVisible.value = false
  activeTab.value = 'draft'
  getList()
}

/** 发送 */
const handleSend = async () => {
  await formRef.value?.validate()
  if (
    !formData.value.userIds?.length &&
    !formData.value.deptIds?.length &&
    !formData.value.sendAll
  ) {
    message.error('请至少选择一种收件范围（人员 / 部门 / 全员）')
    return
  }
  await message.confirm('确认发送吗？')
  formData.value.attachments = attachmentUrls.value
  await MailApi.sendMail({ ...formData.value })
  message.success('发送成功，收件人右上角将收到通知')
  composeVisible.value = false
  activeTab.value = 'sent'
  getList()
}

/** 初始化 */
onMounted(async () => {
  getList()
  // 部门树 + 用户列表
  const depts = await DeptApi.getSimpleDeptList()
  deptTree.value = handleTree(depts)
  userOptions.value = (await UserApi.getSimpleUserList()).map((u: any) => ({
    ...u,
    deptName: depts.find((d) => d.id === u.deptId)?.name || ''
  }))
  // 发送范围：后端做最终校验，前端开关默认放开提示
  fullScope.value = true
})
</script>

<style lang="scss" scoped>
.mail-content {
  max-height: 320px;
  overflow: auto;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 4px;
  padding: 10px;
}
</style>
