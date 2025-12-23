  <template>
    <div class="account-tree">
      <div class="toolbar">
        <el-switch
          v-model="includeBalance"
          active-text="显示余额"
          inactive-text="仅显示科目"
          @change="loadTree"
        />
        <el-button type="primary" @click="handleCreate" style="margin-left: 10px;">新增科目</el-button>
        <el-button @click="loadTree" style="margin-left: 10px;">刷新</el-button>
      </div>

      <el-card style="margin-top: 20px;" v-loading="loading">
        <template #header>
          <span>会计科目表（GnuCash风格）</span>
        </template>

        <el-tree
          :data="accountTree"
          :props="treeProps"
          default-expand-all
          node-key="guid"
          @node-contextmenu="handleContextMenu"
        >
          <template #default="{ data }">
            <span class="tree-node">
              <span class="node-label">
                <span v-if="data.code" class="account-code">{{ data.code }}</span>
                <span class="account-name">{{ data.name }}</span>
                <el-tag v-if="data.placeholder" size="small" type="info" style="margin-left: 5px;">占位</el-tag>
              </span>
              <span class="node-actions">
                <span v-if="includeBalance && !data.placeholder" class="account-balance">
                  <span :class="getBalanceClass(data.balance)">
                    ¥{{ formatBalance(data.balance) }}
                  </span>
                </span>
                <el-button
                  type="text"
                  size="small"
                  @click.stop="handleEdit(data)"
                  style="margin-left: 10px;"
                >
                  编辑
                </el-button>
                <el-button
                  type="text"
                  size="small"
                  @click.stop="handleAddChild(data)"
                  style="margin-left: 5px;"
                >
                  添加子科目
                </el-button>
                <el-button
                  type="text"
                  size="small"
                  danger
                  @click.stop="handleDelete(data)"
                  style="margin-left: 5px;"
                  :disabled="data.placeholder || (data.children && data.children.length > 0)"
                >
                  删除
                </el-button>
              </span>
            </span>
          </template>
        </el-tree>
      </el-card>

      <!-- 创建/编辑对话框 -->
      <el-dialog
        :title="dialogTitle"
        v-model="showDialog"
        width="600px"
        @close="resetForm"
      >
        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-width="120px"
        >
          <el-form-item label="科目名称" prop="name">
            <el-input v-model="form.name" placeholder="请输入科目名称" />
          </el-form-item>
          <el-form-item label="科目编码" prop="code">
            <el-input v-model="form.code" placeholder="请输入科目编码（如：1401）" />
          </el-form-item>
          <el-form-item label="科目类型" prop="accountType">
            <el-select v-model="form.accountType" placeholder="请选择科目类型" :disabled="!!form.parentGuid">
              <el-option label="资产" value="ASSET" />
              <el-option label="负债" value="LIABILITY" />
              <el-option label="所有者权益" value="EQUITY" />
              <el-option label="收入" value="INCOME" />
              <el-option label="费用" value="EXPENSE" />
            </el-select>
          </el-form-item>
          <el-form-item label="父科目" v-if="form.parentGuid">
            <el-input :value="parentAccountName" disabled />
          </el-form-item>
          <el-form-item label="是否占位符">
            <el-switch v-model="form.placeholder" />
            <span style="margin-left: 10px; color: #909399; font-size: 12px;">
              占位符科目不能直接记账，只能作为父科目
            </span>
          </el-form-item>
          <el-form-item label="科目描述">
            <el-input
              v-model="form.description"
              type="textarea"
              :rows="3"
              placeholder="请输入科目描述"
            />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="showDialog = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">确定</el-button>
        </template>
      </el-dialog>
    </div>
  </template>

  <script setup>
  import { ref, onMounted, computed } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { getAccountTree, createAccount, updateAccount, deleteAccount } from '../../../api/account'

  const loading = ref(false)
  const accountTree = ref([])
  const includeBalance = ref(true)
  const showDialog = ref(false)
  const submitting = ref(false)
  const isEdit = ref(false)
  const formRef = ref(null)
  const parentAccountName = ref('')

  const form = ref({
    guid: '',
    name: '',
    code: '',
    accountType: '',
    parentGuid: '',
    description: '',
    placeholder: false
  })

 

  const rules = {
    name: [{ required: true, message: '请输入科目名称', trigger: 'blur' }],
    accountType: [{ required: true, message: '请选择科目类型', trigger: 'change' }]
  }

  const dialogTitle = computed(() => {
    return isEdit.value ? '编辑科目' : (form.value.parentGuid ? '添加子科目' : '新增科目')
  })

  const treeProps = {
    children: 'children',
    label: 'name'
  }

  // 扁平化科目树，用于查找
  const flattenAccountTree = (tree, result = []) => {
    for (const node of tree) {
      result.push(node)
      if (node.children && node.children.length > 0) {
        flattenAccountTree(node.children, result)
      }
    }
    return result
  }

  // 查找科目名称
  const findAccountName = (guid) => {
    const flatList = flattenAccountTree(accountTree.value)
    const account = flatList.find(a => a.guid === guid)
    return account ? account.name : ''
  }

  // 加载科目树
  const loadTree = async () => {
    loading.value = true
    try {
      const res = await getAccountTree({
        includeBalance: includeBalance.value
      })
      accountTree.value = res.data || []
    } catch (error) {
      ElMessage.error('加载科目树失败')
    } finally {
      loading.value = false
    }
  }

  // 处理创建
  const handleCreate = () => {
    isEdit.value = false
    resetForm()
    showDialog.value = true
  }

  // 处理添加子科目
  const handleAddChild = (data) => {
    isEdit.value = false
    resetForm()
    form.value.parentGuid = data.guid
    form.value.accountType = data.accountType
    parentAccountName.value = data.name
    showDialog.value = true
  }

  // 处理编辑
  const handleEdit = (data) => {
    isEdit.value = true
    form.value.guid = data.guid
    form.value.name = data.name
    form.value.code = data.code || ''
    form.value.accountType = data.accountType
    form.value.parentGuid = data.parentGuid || ''
    form.value.description = data.description || ''
    form.value.placeholder = data.placeholder || false
    if (data.parentGuid) {
      parentAccountName.value = findAccountName(data.parentGuid)
    }
    showDialog.value = true
  }

  // 处理删除
  const handleDelete = async (data) => {
    try {
      await ElMessageBox.confirm(
        `确定要删除科目"${data.name}"吗？删除后无法恢复。`,
        '确认删除',
        {
          type: 'warning'
        }
      )
      await deleteAccount(data.guid)
      ElMessage.success('删除成功')
      loadTree()
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error(error.message || '删除失败')
      }
    }
  }

  // 处理提交
  const handleSubmit = async () => {
    if (!formRef.value) return
    await formRef.value.validate(async (valid) => {
      if (!valid) return

      submitting.value = true
      try {
        if (isEdit.value) {
          await updateAccount({
            guid: form.value.guid,
            name: form.value.name,
            code: form.value.code,
            description: form.value.description,
            placeholder: form.value.placeholder
          })
          ElMessage.success('更新成功')
        } else {
          await createAccount({
            name: form.value.name,
            code: form.value.code,
            accountType: form.value.accountType,
            parentGuid: form.value.parentGuid || undefined,
            description: form.value.description,
            placeholder: form.value.placeholder
          })
          ElMessage.success('创建成功')
        }
        showDialog.value = false
        loadTree()
      } catch (error) {
        ElMessage.error(error.message || '操作失败')
      } finally {
        submitting.value = false
      }
    })
  }

  // 重置表单
  const resetForm = () => {
    form.value = {
      guid: '',
      name: '',
      code: '',
      accountType: '',
      parentGuid: '',
      description: '',
      placeholder: false
    }
    parentAccountName.value = ''
    if (formRef.value) {
      formRef.value.clearValidate()
    }
  }

  // 处理右键菜单
  const handleContextMenu = (event, data) => {
    event.preventDefault()
  }

  // 格式化余额
  const formatBalance = (balance) => {
    if (!balance) return '0.00'
    return Math.abs(balance).toFixed(2)
  }

  // 获取余额样式
  const getBalanceClass = (balance) => {
    if (!balance || balance === 0) return 'balance-zero'
    return balance > 0 ? 'balance-debit' : 'balance-credit'
  }

  onMounted(() => {
    loadTree()
  })
  </script>

  <style scoped>
  .account-tree {
    padding: 20px;
  }

  .toolbar {
    display: flex;
    align-items: center;
  }

  .tree-node {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    padding-right: 20px;
  }

  .node-actions {
    display: flex;
    align-items: center;
  }

  .node-label {
    display: flex;
    align-items: center;
  }

  .account-code {
    font-weight: bold;
    color: #409EFF;
    margin-right: 8px;
  }

  .account-name {
    color: #303133;
  }

  .account-balance {
    font-weight: bold;
    margin-left: 10px;
  }

  .balance-debit {
    color: #67C23A;
  }

  .balance-credit {
    color: #F56C6C;
  }

  .balance-zero {
    color: #909399;
  }
  </style>