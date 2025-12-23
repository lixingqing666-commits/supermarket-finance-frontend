<template>
  <div class="page-employee-list">
    <div class="toolbar">
      <el-input v-model="search" placeholder="搜索姓名或工号" size="small" style="width:240px" @keyup.enter="fetchList" />
      <div class="toolbar-controls">
        <el-button type="primary" size="small" @click="openCreate">新建员工</el-button>
      </div>
    </div>

    <el-table :data="list" style="width:100%" stripe size="small">
      <el-table-column prop="employeeId" label="工号" width="140" />
      <el-table-column prop="name" label="姓名" width="140" />
      <el-table-column prop="department" label="部门" />
      <el-table-column prop="position" label="职位" />
      <el-table-column prop="phone" label="电话" width="140" />
      <el-table-column label="操作" width="180">
        <template #default="{ row }">
          <el-button type="text" size="small" @click="openEdit(row)">编辑</el-button>
          <el-button type="text" size="small" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog :title="dialogTitle" v-model="dialogVisible">
      <el-form :model="form" label-width="100px">
        <el-form-item label="工号">
          <el-input v-model="form.employeeId" />
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="部门">
          <el-input v-model="form.department" />
        </el-form-item>
        <el-form-item label="职位">
          <el-input v-model="form.position" />
        </el-form-item>
        <el-form-item label="电话">
          <el-input v-model="form.phone" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" />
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
import { ref, onMounted, computed } from 'vue'
import { listEmployees, createEmployee, updateEmployee, deleteEmployee } from '@/api/employee'
import { ElMessage, ElMessageBox } from 'element-plus'

const list = ref([])
const search = ref('')
const dialogVisible = ref(false)
const form = ref({
  guid: '',
  employeeId: '',
  name: '',
  department: '',
  position: '',
  phone: '',
  email: ''
})

const dialogTitle = computed(() => (form.value.guid ? '编辑员工' : '新建员工'))

async function fetchList() {
  try {
    const res = await listEmployees()
    if (res && res.data) list.value = res.data
  } catch (err) {
    ElMessage.error('加载员工列表失败')
  }
}

function openCreate() {
  form.value = { guid: '', employeeId: '', name: '', department: '', position: '', phone: '', email: '' }
  dialogVisible.value = true
}

function openEdit(row) {
  form.value = { ...row }
  dialogVisible.value = true
}

async function save() {
  try {
    if (form.value.guid) {
      await updateEmployee(form.value.guid, form.value)
      ElMessage.success('更新成功')
    } else {
      await createEmployee(form.value)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchList()
  } catch (err) {
    ElMessage.error('保存失败')
  }
}

async function remove(row) {
  try {
    await ElMessageBox.confirm('确定删除该员工？', '删除确认')
    await deleteEmployee(row.guid)
    ElMessage.success('已删除')
    fetchList()
  } catch (err) {}
}

onMounted(() => {
  fetchList()
})
</script>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}
.toolbar-controls {
  margin-left: auto;
}
</style>


