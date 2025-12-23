  <template>
    <div class="user-management">
      <el-card>
        <template #header>
          <div class="card-header">
            <span>用户管理</span>
            <el-button type="primary" @click="showCreateDialog = true">新增用户</el-button>
          </div>
        </template>

        <el-table :data="userList" border>
          <el-table-column prop="username" label="用户名" />
          <el-table-column prop="realName" label="真实姓名" />
          <el-table-column prop="role" label="角色">
            <template #default="{ row }">
              <el-tag :type="getRoleType(row.role)">{{ getRoleText(row.role) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="active" label="状态">
            <template #default="{ row }">
              <el-tag :type="row.active === 1 ? 'success' : 'danger'">
                {{ row.active === 1 ? '启用' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="lastLoginAt" label="最后登录时间" width="180" />
          <el-table-column label="操作" width="150">
            <template #default="{ row }">
              <el-button
                :type="row.active === 1 ? 'warning' : 'success'"
                size="small"
                @click="toggleStatus(row)"
              >
                {{ row.active === 1 ? '禁用' : '启用' }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <el-dialog v-model="showCreateDialog" title="新增用户" width="500px">
        <el-form :model="createForm" :rules="rules" ref="formRef" label-width="100px">
          <el-form-item label="用户名" prop="username">
            <el-input v-model="createForm.username" placeholder="请输入用户名" />
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input v-model="createForm.password" type="password" placeholder="请输入密码" />
          </el-form-item>
          <el-form-item label="真实姓名" prop="realName">
            <el-input v-model="createForm.realName" placeholder="请输入真实姓名" />
          </el-form-item>
          <el-form-item label="角色" prop="role">
            <el-select v-model="createForm.role" placeholder="请选择角色">
              <el-option label="采购员" value="PURCHASER" />
              <el-option label="会计" value="ACCOUNTANT" />
            </el-select>
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="showCreateDialog = false">取消</el-button>
          <el-button type="primary" @click="handleCreate">确定</el-button>
        </template>
      </el-dialog>
    </div>
  </template>

  <script setup>
  import { ref, onMounted } from 'vue'
  import { listUsers, createUser, toggleUserStatus } from '@/api/user'
  import { ElMessage } from 'element-plus'

  const userList = ref([])
  const showCreateDialog = ref(false)
  const formRef = ref(null)

  const createForm = ref({
    username: '',
    password: '',
    realName: '',
    role: ''
  })

  const rules = {
    username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
    password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
    realName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
    role: [{ required: true, message: '请选择角色', trigger: 'change' }]
  }

  const getRoleType = (role) => {
    const map = {
      'BOSS': 'danger',
      'PURCHASER': 'primary',
      'ACCOUNTANT': 'success'
    }
    return map[role] || 'info'
  }

  const getRoleText = (role) => {
    const map = {
      'BOSS': '老板',
      'PURCHASER': '采购员',
      'ACCOUNTANT': '会计'
    }
    return map[role] || role
  }

  const loadUsers = async () => {
    try {
      const res = await listUsers()
      userList.value = res.data
    } catch (error) {
      ElMessage.error('加载用户列表失败')
    }
  }

  const handleCreate = async () => {
    if (!formRef.value) return
    await formRef.value.validate(async (valid) => {
      if (!valid) return
      try {
        await createUser(createForm.value)
        ElMessage.success('创建用户成功')
        showCreateDialog.value = false
        createForm.value = { username: '', password: '', realName: '', role: '' }
        loadUsers()
      } catch (error) {
        ElMessage.error('创建用户失败')
      }
    })
  }

  const toggleStatus = async (user) => {
    try {
      const newStatus = user.active === 1 ? 0 : 1
      await toggleUserStatus(user.guid, newStatus)
      ElMessage.success('操作成功')
      loadUsers()
    } catch (error) {
      ElMessage.error('操作失败')
    }
  }

  onMounted(() => {
    loadUsers()
  })
  </script>

  <style scoped>
  .user-management {
    padding: 20px;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  </style>