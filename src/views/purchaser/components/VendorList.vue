  <template>
    <div class="vendor-list">
      <div class="toolbar">
        <el-input
          v-model="keyword"
          placeholder="搜索供应商（名称、编码、联系人、电话）"
          style="width: 300px; margin-right: 10px;"
          clearable
          @clear="handleSearch"
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-button type="primary" @click="showCreateDialog = true">新增供应商</el-button>
      </div>

      <el-table :data="vendorList" style="margin-top: 20px;" v-loading="loading" empty-text="暂无供应商数据">
        <el-table-column prop="id" label="供应商编码" width="150">
          <template #default="{ row }">
            {{ row.id || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="name" label="供应商名称">
          <template #default="{ row }">
            {{ row.name || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="addrName" label="联系人" width="120">
          <template #default="{ row }">
            {{ row.addrName || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="addrPhone" label="联系电话" width="150">
          <template #default="{ row }">
            {{ row.addrPhone || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="addrAddr1" label="地址">
          <template #default="{ row }">
            {{ row.addrAddr1 || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.active === 1 ? 'success' : 'danger'">
              {{ row.active === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button
              :type="row.active === 1 ? 'warning' : 'success'"
              link
              size="small"
              @click="handleToggleActive(row)"
            >
              {{ row.active === 1 ? '禁用' : '启用' }}
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model="currentPage"
        :page-size="pageSize"
        :total="total"
        layout="total, prev, pager, next"
        style="margin-top: 20px; text-align: right;"
        @current-change="loadList"
      />

      <el-dialog
        v-model="showCreateDialog"
        :title="isEdit ? '编辑供应商' : '新增供应商'"
        width="600px"
        @close="resetForm"
      >
        <el-form :model="vendorForm" :rules="rules" ref="formRef" label-width="100px">
          <el-form-item label="供应商编码" prop="id">
            <el-input v-model="vendorForm.id" placeholder="请输入供应商编码" />
          </el-form-item>
          <el-form-item label="供应商名称" prop="name">
            <el-input v-model="vendorForm.name" placeholder="请输入供应商名称" />
          </el-form-item>
          <el-form-item label="联系人">
            <el-input v-model="vendorForm.addrName" placeholder="请输入联系人" />
          </el-form-item>
          <el-form-item label="联系电话">
            <el-input v-model="vendorForm.addrPhone" placeholder="请输入联系电话" />
          </el-form-item>
          <el-form-item label="地址">
            <el-input v-model="vendorForm.addrAddr1" type="textarea" :rows="3" placeholder="请输入地址" />
          </el-form-item>
          <el-form-item label="备注">
            <el-input v-model="vendorForm.notes" type="textarea" :rows="2" placeholder="请输入备注" />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="showCreateDialog = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </template>
      </el-dialog>
    </div>
  </template>

  <script setup>
  import { ref, onMounted } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { Search } from '@element-plus/icons-vue'
  import {
    getVendorList,
    createVendor,
    updateVendor,
    deleteVendor,
    toggleVendorActive,
    getVendorDetail
  } from '@/api/vendor'

  const loading = ref(false)
  const vendorList = ref([])
  const currentPage = ref(1)
  const pageSize = ref(10)
  const total = ref(0)
  const keyword = ref('')
  const showCreateDialog = ref(false)
  const isEdit = ref(false)
  const editingGuid = ref('')
  const formRef = ref(null)

  const vendorForm = ref({
    id: '',
    name: '',
    addrName: '',
    addrPhone: '',
    addrAddr1: '',
    notes: ''
  })

  const rules = {
    name: [{ required: true, message: '请输入供应商名称', trigger: 'blur' }]
  }

  const loadList = async () => {
    loading.value = true
    try {
      const res = await getVendorList({
        current: currentPage.value,
        size: pageSize.value,
        keyword: keyword.value || undefined
      })
      console.log('供应商列表响应:', res)
      // 处理PageResult结构
      if (res.data && res.data.records) {
        vendorList.value = res.data.records || []
        total.value = res.data.total || 0
      } else if (Array.isArray(res.data)) {
        // 兼容直接返回数组的情况
        vendorList.value = res.data
        total.value = res.data.length
      } else {
        vendorList.value = []
        total.value = 0
      }
      console.log('供应商列表数据:', vendorList.value)
    } catch (error) {
      console.error('加载供应商列表失败:', error)
      ElMessage.error(error.message || '加载供应商列表失败')
      vendorList.value = []
      total.value = 0
    } finally {
      loading.value = false
    }
  }

  const handleSearch = () => {
    currentPage.value = 1
    loadList()
  }

  const resetForm = () => {
    isEdit.value = false
    editingGuid.value = ''
    vendorForm.value = {
      id: '',
      name: '',
      addrName: '',
      addrPhone: '',
      addrAddr1: '',
      notes: ''
    }
    if (formRef.value) {
      formRef.value.clearValidate()
    }
  }

  const handleEdit = async (row) => {
    try {
      const res = await getVendorDetail(row.guid)
      const vendor = res.data
      vendorForm.value = {
        id: vendor.id || '',
        name: vendor.name || '',
        addrName: vendor.addrName || '',
        addrPhone: vendor.addrPhone || '',
        addrAddr1: vendor.addrAddr1 || '',
        notes: vendor.notes || ''
      }
      isEdit.value = true
      editingGuid.value = row.guid
      showCreateDialog.value = true
    } catch (error) {
      ElMessage.error('加载供应商详情失败')
    }
  }

  const handleSubmit = async () => {
    if (!formRef.value) return
    await formRef.value.validate(async (valid) => {
      if (!valid) return
      try {
        if (isEdit.value) {
          await updateVendor(editingGuid.value, vendorForm.value)
          ElMessage.success('更新成功')
        } else {
          await createVendor(vendorForm.value)
          ElMessage.success('创建成功')
        }
        showCreateDialog.value = false
        resetForm()
        loadList()
      } catch (error) {
        ElMessage.error(error.message || (isEdit.value ? '更新失败' : '创建失败'))
      }
    })
  }

  const handleToggleActive = async (row) => {
    try {
      await ElMessageBox.confirm(
        `确定要${row.active === 1 ? '禁用' : '启用'}供应商"${row.name}"吗？`,
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )
      await toggleVendorActive(row.guid)
      ElMessage.success(`${row.active === 1 ? '禁用' : '启用'}成功`)
      loadList()
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error('操作失败')
      }
    }
  }

  const handleDelete = async (row) => {
    try {
      await ElMessageBox.confirm(`确定要删除供应商"${row.name}"吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      await deleteVendor(row.guid)
      ElMessage.success('删除成功')
      loadList()
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error('删除失败')
      }
    }
  }

  onMounted(() => {
    loadList()
  })
  </script>

  <style scoped>
  .vendor-list {
    padding: 20px;
  }

  .toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  </style>
