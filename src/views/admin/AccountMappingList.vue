<template>
  <div class="account-mapping">
    <div class="toolbar">
      <el-select v-model="sourceType" placeholder="来源类型" style="width: 200px;" @change="loadList">
        <el-option label="销售 (SALES)" value="SALES" />
        <el-option label="收货 (RECEIPT)" value="RECEIPT" />
      </el-select>
      <el-button type="primary" @click="openCreate">新增映射</el-button>
    </div>

    <el-table :data="mappings" v-loading="loading" style="width:100%">
      <el-table-column prop="mappingKey" label="映射键 (paymentMethod)" width="180" />
      <el-table-column label="借方科目" width="240">
        <template #default="{ row }">
          <div>{{ getAccountLabel(row.debitAccountGuid) }}</div>
        </template>
      </el-table-column>
      <el-table-column label="贷方科目" width="240">
        <template #default="{ row }">
          <div>{{ getAccountLabel(row.creditAccountGuid) }}</div>
        </template>
      </el-table-column>
      <el-table-column prop="description" label="说明" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link size="small" @click="openEdit(row)">编辑</el-button>
          <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="showDialog" :title="dialogTitle" width="700px" @close="resetForm">
      <el-form :model="form" ref="formRef" label-width="140px">
        <el-form-item label="映射键 (paymentMethod)" prop="mappingKey">
          <el-input v-model="form.mappingKey" placeholder="eg. CASH, CARD 或 *" />
        </el-form-item>
        <el-form-item label="借方科目 (GUID)">
          <el-select v-model="form.debitAccountGuid" filterable placeholder="请选择借方科目">
            <el-option v-for="acc in flatAccounts" :key="acc.guid" :label="`${acc.code || ''} ${acc.name}`" :value="acc.guid" />
          </el-select>
        </el-form-item>
        <el-form-item label="贷方科目 (GUID)">
          <el-select v-model="form.creditAccountGuid" filterable placeholder="请选择贷方科目">
            <el-option v-for="acc in flatAccounts" :key="acc.guid" :label="`${acc.code || ''} ${acc.name}`" :value="acc.guid" />
          </el-select>
        </el-form-item>
        <el-form-item label="说明">
          <el-input v-model="form.description" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listAccountMappings, createAccountMapping, updateAccountMapping, deleteAccountMapping } from '@/api/accountMapping'
import { getAccountTree } from '@/api/account'

const sourceType = ref('SALES')
const mappings = ref([])
const loading = ref(false)

const showDialog = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const form = ref({
  guid: '',
  sourceType: 'SALES',
  mappingKey: '*',
  debitAccountGuid: '',
  creditAccountGuid: '',
  description: ''
})

const accountTree = ref([])
const flatAccounts = ref([])

const flatten = (tree, res = []) => {
  for (const n of tree) {
    res.push(n)
    if (n.children && n.children.length) flatten(n.children, res)
  }
  return res
}

const loadAccounts = async () => {
  try {
    const res = await getAccountTree({ includeBalance: false })
    accountTree.value = res.data || []
    flatAccounts.value = flatten(accountTree.value)
  } catch (e) {
    console.error(e)
  }
}

const loadList = async () => {
  loading.value = true
  try {
    const res = await listAccountMappings(sourceType.value)
    mappings.value = res.data || []
  } catch (e) {
    ElMessage.error('加载映射失败')
  } finally {
    loading.value = false
  }
}

const getAccountLabel = (guid) => {
  const acc = flatAccounts.value.find(a => a.guid === guid)
  return acc ? `${acc.code || ''} ${acc.name}` : guid || '-'
}

const openCreate = () => {
  isEdit.value = false
  form.value = {
    guid: '',
    sourceType: sourceType.value,
    mappingKey: '*',
    debitAccountGuid: '',
    creditAccountGuid: '',
    description: ''
  }
  showDialog.value = true
}

const openEdit = (row) => {
  isEdit.value = true
  form.value = { ...row, sourceType: sourceType.value }
  showDialog.value = true
}

const resetForm = () => {
  form.value = {
    guid: '',
    sourceType: sourceType.value,
    mappingKey: '*',
    debitAccountGuid: '',
    creditAccountGuid: '',
    description: ''
  }
}

const handleSubmit = async () => {
  if (!form.value.mappingKey) {
    ElMessage.warning('请填写映射键')
    return
  }
  try {
    if (isEdit.value) {
      await updateAccountMapping(form.value)
      ElMessage.success('更新成功')
    } else {
      await createAccountMapping({ ...form.value, sourceType: sourceType.value })
      ElMessage.success('创建成功')
    }
    showDialog.value = false
    loadList()
  } catch (e) {
    ElMessage.error(e.message || '操作失败')
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定删除该映射？', '确认', { type: 'warning' })
    await deleteAccountMapping(row.guid)
    ElMessage.success('删除成功')
    loadList()
  } catch (e) {
    if (e !== 'cancel') ElMessage.error('删除失败')
  }
}

onMounted(() => {
  loadAccounts()
  loadList()
})
</script>

<style scoped>
.toolbar {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 12px;
}
</style>
</script>

<style scoped>
.account-mapping {
  padding: 20px;
}
</style>


