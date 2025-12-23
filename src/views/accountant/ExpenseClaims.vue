<template>
  <div class="expense-claims">
    <div class="toolbar">
      <el-button type="primary" @click="openCreate">新建报销</el-button>
      <div class="toolbar-controls">
        <el-input v-model="employeeFilter" placeholder="按员工过滤" size="small" style="width:200px" @keyup.enter="fetchList" />
      </div>
    </div>

    <el-table :data="claims" stripe size="small" style="width:100%">
      <el-table-column prop="claimNumber" label="报销单号" width="200" />
      <el-table-column prop="employeeGuid" label="员工" width="160">
        <template #default="{ row }">{{ employeeNameMap[row.employeeGuid] || row.employeeGuid }}</template>
      </el-table-column>
      <el-table-column prop="claimDate" label="报销日期" width="140" />
      <el-table-column prop="totalAmount" label="金额" width="120" />
      <el-table-column prop="status" label="状态" width="120" />
      <el-table-column label="操作" width="240">
        <template #default="{ row }">
          <el-button type="text" size="small" @click="view(row)">查看</el-button>
          <el-button v-if="row.status==='DRAFT'" type="text" size="small" @click="submit(row)">提交</el-button>
          <el-button v-if="row.status==='PENDING' && userStore.isBoss" type="text" size="small" @click="approve(row)">通过</el-button>
          <el-button v-if="row.status==='PENDING' && userStore.isBoss" type="text" size="small" @click="reject(row)">拒绝</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="800px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="员工">
          <el-select v-model="form.employeeGuid" placeholder="选择员工">
            <el-option v-for="e in employees" :key="e.guid" :label="e.name" :value="e.guid"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="报销日期">
          <el-date-picker v-model="form.claimDate" type="date" placeholder="选择日期" />
        </el-form-item>
        <el-form-item label="金额">
          <el-input-number v-model="form.totalAmount" :min="0" :step="0.01" />
        </el-form-item>
        <el-form-item label="说明">
          <el-input type="textarea" v-model="form.description" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { listClaims, createClaim, submitClaim, approveClaim, rejectClaim, getClaim } from '@/api/expense'
import { listEmployees } from '@/api/employee'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'

const claims = ref([])
const employees = ref([])
const employeeNameMap = ref({})
const employeeFilter = ref('')

const dialogVisible = ref(false)
const form = ref({
  guid: '',
  claimNumber: '',
  employeeGuid: '',
  claimDate: '',
  totalAmount: 0,
  description: ''
})

const dialogTitle = ref('新建报销')

const userStore = useUserStore()

async function fetchList() {
  try {
    const res = await listClaims(1, 100, employeeFilter.value)
    claims.value = (res.data && res.data.records) || []
  } catch (err) {
    ElMessage.error('加载报销单失败')
  }
}

async function loadEmployees() {
  try {
    const res = await listEmployees()
    employees.value = res.data || []
    const map = {}
    for (const e of employees.value) map[e.guid] = e.name
    employeeNameMap.value = map
  } catch (err) {}
}

function openCreate() {
  form.value = { guid: '', claimNumber: '', employeeGuid: '', claimDate: '', totalAmount: 0, description: '' }
  dialogTitle.value = '新建报销'
  dialogVisible.value = true
}

async function save() {
  try {
    if (form.value.guid) {
      await createClaim(form.value) // reuse create for simplicity
    } else {
      await createClaim(form.value)
    }
    ElMessage.success('保存成功')
    dialogVisible.value = false
    fetchList()
  } catch (err) {
    ElMessage.error('保存失败')
  }
}

async function view(row) {
  // fetch detail from backend (includes lines)
  try {
    const res = await getClaim(row.guid)
    const payload = (res && res.data) ? res.data : res
    const claim = payload.claim || payload
    const lines = payload.lines || []
    const text = `报销单号: ${claim.claimNumber || claim.claim_number || ''}\n员工: ${employeeNameMap.value[claim.employeeGuid] || claim.employeeGuid}\n日期: ${claim.claimDate || ''}\n金额: ${claim.totalAmount || claim.total_amount || ''}\n状态: ${claim.status || ''}\n说明: ${claim.description || ''}\n\n明细:\n` + lines.map(l => `- ${l.description || l.description}: 金额 ${l.amount || l.amount}, 税 ${l.taxAmount || l.tax_amount || 0}`).join('\n')
    ElMessageBox.alert(text, '报销单详情', { confirmButtonText: '关闭', dangerouslyUseHTMLString: false })
  } catch (err) {
    ElMessage.error('加载详情失败')
  }
}

async function submit(row) {
  try {
    await submitClaim(row.guid)
    ElMessage.success('已提交')
    fetchList()
  } catch (err) {
    ElMessage.error('提交失败')
  }
}

async function approve(row) {
  try {
    await approveClaim(row.guid, 'system')
    ElMessage.success('已通过')
    fetchList()
  } catch (err) {
    ElMessage.error('操作失败')
  }
}

async function reject(row) {
  try {
    const reason = await ElMessageBox.prompt('请输入拒绝原因', '拒绝', { confirmButtonText: '确定', cancelButtonText: '取消' })
    if (reason) {
      await rejectClaim(row.guid, 'system', reason.value)
      ElMessage.success('已拒绝')
      fetchList()
    }
  } catch (err) {}
}

onMounted(() => {
  fetchList()
  loadEmployees()
})
</script>

<style scoped>
.toolbar {
  display:flex;
  align-items:center;
  gap:12px;
  margin-bottom:12px;
}
.toolbar-controls {
  margin-left:auto;
}
</style>


