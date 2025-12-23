  <template>
    <div class="transaction-list">
      <div class="toolbar">
        <el-tabs v-model="activeTab" @tab-change="handleTabChange">
          <el-tab-pane label="全部凭证" name="all" />
          <el-tab-pane label="待审核" name="pending">
            <template #label>
              <el-badge :value="pendingCount" :hidden="pendingCount === 0" class="item">
                待审核
              </el-badge>
            </template>
          </el-tab-pane>
          <el-tab-pane label="已审核" name="approved" />
          <el-tab-pane label="已过账" name="posted" />
        </el-tabs>
        <div class="toolbar-controls">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            class="control-item"
            @change="loadList"
          />
          <el-select v-model="statusFilter" placeholder="状态筛选" clearable class="control-item" style="width: 150px;" @change="loadList">
            <el-option label="全部" value="" />
            <el-option label="草稿" value="DRAFT" />
            <el-option label="待审核" value="PENDING" />
            <el-option label="已审核" value="APPROVED" />
            <el-option label="已过账" value="POSTED" />
            <el-option label="已拒绝" value="REJECTED" />
          </el-select>
          <el-select v-model="sourceFilter" placeholder="来源筛选" clearable class="control-item" style="width: 160px;" @change="loadList">
            <el-option label="全部" value="" />
            <el-option label="手工" value="MANUAL" />
            <el-option label="收货" value="RECEIPT" />
            <el-option label="退货" value="RETURN" />
            <el-option label="销售" value="SALES" />
            <el-option label="其他" value="OTHER" />
          </el-select>
          <el-button @click="loadList" class="control-item">查询</el-button>
          <el-input v-model="searchGuid" placeholder="凭证 GUID 搜索" size="small" style="width: 260px; margin-left: 8px;" />
          <el-button @click="searchByGuid" class="control-item">按 GUID 查找</el-button>
          <el-button @click="resetFilter" class="control-item">重置</el-button>
          <el-button type="primary" @click="showCreateDialog = true" class="control-item">创建凭证</el-button>
          <el-button type="primary" plain @click="handleBatchPost" class="control-item" :disabled="!selectedRows.length">批量过账</el-button>
        </div>
      </div>

      <el-table
        :data="transactionList"
        style="margin-top: 20px;"
        v-loading="loading"
        row-key="guid"
        @selection-change="onSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="num" label="凭证编号" width="180" />
        <el-table-column label="记账日期" width="120">
          <template #default="{ row }">
            {{ formatDate(row.postDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="description" label="摘要" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="来源" width="100">
          <template #default="{ row }">
            {{ getSourceText(row.sourceType) }}
          </template>
        </el-table-column>
        <el-table-column label="录入时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.enterDate) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="viewDetail(row)">
              查看详情
            </el-button>
            <el-button v-if="row.status === 'DRAFT'" type="warning" size="small" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button v-if="row.status === 'DRAFT'" type="success" size="small" @click="handleSubmit(row)">
              提交审核
            </el-button>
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

      <el-dialog v-model="detailDialogVisible" title="凭证详情" width="800px" @close="resetDetail">
        <div v-if="currentTransaction">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="凭证编号">{{ currentTransaction.num }}</el-descriptions-item>
            <el-descriptions-item label="记账日期">{{ formatDate(currentTransaction.postDate) }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusType(currentTransaction.status)" size="small">
                {{ getStatusText(currentTransaction.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="来源">{{ getSourceText(currentTransaction.sourceType) }}</el-descriptions-item>
            <el-descriptions-item label="摘要" :span="2">{{ currentTransaction.description }}</el-descriptions-item>
            <el-descriptions-item label="录入时间">{{ formatDateTime(currentTransaction.enterDate) }}</el-descriptions-item>
            <el-descriptions-item label="创建人">{{ currentTransaction.createdBy || '-' }}</el-descriptions-item>
            <el-descriptions-item v-if="currentTransaction.approvedBy" label="审核人">{{ currentTransaction.approvedBy }}</el-descriptions-item>
            <el-descriptions-item v-if="currentTransaction.approvedAt" label="审核时间">{{ formatDateTime(currentTransaction.approvedAt) }}</el-descriptions-item>
          </el-descriptions>

          <el-divider content-position="left">分录明细</el-divider>

          <el-table :data="splitList" border v-loading="splitLoading">
            <el-table-column prop="accountCode" label="科目编码" width="120" />
            <el-table-column prop="accountName" label="科目名称" />
            <el-table-column prop="memo" label="摘要">
              <template #default="{ row }">
                <div v-if="isEditingSplits">
                  <el-input v-model="row.memo" size="small" />
                </div>
                <div v-else>
                  {{ row.memo || '-' }}
                </div>
              </template>
            </el-table-column>
            <el-table-column label="借方" width="140" align="right">
              <template #default="{ row }">
                <div v-if="isEditingSplits">
                  <el-input-number
                    v-model.number="row.debit"
                    :min="0"
                    :step="0.01"
                    controls-position="right"
                    size="small"
                    @change="onSplitDebitChange(row)"
                    :precision="2"
                    style="width: 120px;"
                  />
                </div>
                <div v-else>
                  <span v-if="row.value > 0" class="debit-amount">¥{{ row.value.toFixed(2) }}</span>
                  <span v-else>-</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="贷方" width="140" align="right">
              <template #default="{ row }">
                <div v-if="isEditingSplits">
                  <el-input-number
                    v-model.number="row.credit"
                    :min="0"
                    :step="0.01"
                    controls-position="right"
                    size="small"
                    @change="onSplitCreditChange(row)"
                    :precision="2"
                    style="width: 120px;"
                  />
                </div>
                <div v-else>
                  <span v-if="row.value < 0" class="credit-amount">¥{{ Math.abs(row.value).toFixed(2) }}</span>
                  <span v-else>-</span>
                </div>
              </template>
            </el-table-column>
          </el-table>

          <el-divider content-position="left">审计日志</el-divider>
          <el-table :data="auditLogs" style="margin-top: 10px;">
            <el-table-column prop="created_at" label="时间" width="180">
              <template #default="{ row }">
                {{ formatDateTime(row.createdAt) }}
              </template>
            </el-table-column>
            <el-table-column prop="action" label="操作" width="160" />
            <el-table-column prop="message" label="说明" />
            <el-table-column prop="created_by" label="执行者" width="120" />
          </el-table>

          <div class="split-summary">
            <el-row :gutter="20">
              <el-col :span="8">
                <div class="summary-item">
                  <span>借方合计：</span>
                  <span class="debit-amount">¥{{ debitTotal.toFixed(2) }}</span>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="summary-item">
                  <span>贷方合计：</span>
                  <span class="credit-amount">¥{{ creditTotal.toFixed(2) }}</span>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="summary-item">
                  <span>差额：</span>
                  <span :class="balance === 0 ? 'debit-amount' : 'credit-amount'">
                    ¥{{ balance.toFixed(2) }}
                  </span>
                </div>
              </el-col>
            </el-row>
            <el-alert
              v-if="Math.abs(balance) < 0.01"
              title="借贷平衡"
              type="success"
              :closable="false"
              style="margin-top: 10px;"
            />
            <el-alert
              v-else
              title="借贷不平衡！"
              type="error"
              :closable="false"
              style="margin-top: 10px;"
            />
          </div>
        </div>

        <template #footer>
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <template v-if="isEditingSplits">
                <el-button type="primary" @click="saveSplits">保存分录</el-button>
                <el-button @click="cancelEditSplits">取消</el-button>
              </template>
              <template v-else>
                <el-button v-if="currentTransaction && currentTransaction.status === 'PENDING'" type="success" @click="handleApprove">
                  审核通过
                </el-button>
                <el-button v-if="currentTransaction && currentTransaction.status === 'PENDING'" type="danger" @click="showRejectDialog = true">
                  拒绝
                </el-button>
                <el-button v-if="currentTransaction && currentTransaction.status === 'APPROVED'" type="primary" @click="handlePost">
                  过账
                </el-button>
                <el-button v-if="currentTransaction && (currentTransaction.status === 'DRAFT' || currentTransaction.status === 'REJECTED' || currentTransaction.status === 'PENDING')" type="warning" @click="startEditSplits">
                  编辑分录
                </el-button>
                <el-button v-if="currentTransaction && (currentTransaction.status === 'DRAFT' || currentTransaction.status === 'REJECTED')" type="warning" @click="handleEdit(currentTransaction)">
                  编辑凭证
                </el-button>
              </template>
            </div>
            <el-button @click="detailDialogVisible = false">关闭</el-button>
          </div>
        </template>
      </el-dialog>

      <!-- 拒绝原因对话框 -->
      <el-dialog v-model="showRejectDialog" title="拒绝凭证" width="500px">
        <el-form>
          <el-form-item label="拒绝原因">
            <el-input
              v-model="rejectReason"
              type="textarea"
              :rows="4"
              placeholder="请输入拒绝原因（可选）"
            />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="showRejectDialog = false">取消</el-button>
          <el-button type="danger" @click="handleReject">确认拒绝</el-button>
        </template>
      </el-dialog>

      <!-- 创建凭证对话框 -->
      <el-dialog v-model="showCreateDialog" title="创建会计凭证" width="900px" @close="resetCreateForm">
        <el-form :model="createForm" :rules="createRules" ref="createFormRef" label-width="100px">
          <el-form-item label="凭证编号" prop="num">
            <el-input v-model="createForm.num" placeholder="留空自动生成" />
          </el-form-item>
          <el-form-item label="记账日期" prop="postDate">
            <el-date-picker
              v-model="createForm.postDate"
              type="datetime"
              format="YYYY-MM-DD HH:mm:ss"
              value-format="YYYY-MM-DD HH:mm:ss"
              placeholder="选择记账日期"
              style="width: 100%;"
            />
          </el-form-item>
          <el-form-item label="摘要" prop="description">
            <el-input v-model="createForm.description" placeholder="请输入摘要" />
          </el-form-item>
          <el-form-item label="货币">
            <el-select v-model="createForm.currencyGuid" style="width: 100%;" disabled>
              <el-option :label="currencyName" :value="currencyGuid" />
            </el-select>
          </el-form-item>
          <el-form-item label="分录明细" prop="splits">
            <div style="width: 100%;">
              <el-table :data="createForm.splits" border style="width: 100%;">
                <el-table-column label="科目" width="250">
                  <template #default="{ row, $index }">
                    <el-select
                      v-model="row.accountGuid"
                      placeholder="选择科目"
                      filterable
                      style="width: 100%;"
                      @change="updateSplitAccount($index)"
                    >
                      <el-option
                        v-for="account in flatAccountList"
                        :key="account.guid"
                        :label="`${account.code || ''} - ${account.name}`"
                        :value="account.guid"
                        :disabled="account.placeholder"
                      />
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column label="摘要" width="200">
                  <template #default="{ row }">
                    <el-input v-model="row.memo" placeholder="摘要" />
                  </template>
                </el-table-column>
                <el-table-column label="借方" width="150">
                  <template #default="{ row, $index }">
                    <el-input-number
                      v-model="row.debit"
                      :precision="2"
                      :min="0"
                      :controls="false"
                      style="width: 100%;"
                      @change="updateSplitValue($index)"
                    />
                  </template>
                </el-table-column>
                <el-table-column label="贷方" width="150">
                  <template #default="{ row, $index }">
                    <el-input-number
                      v-model="row.credit"
                      :precision="2"
                      :min="0"
                      :controls="false"
                      style="width: 100%;"
                      @change="updateSplitValue($index)"
                    />
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="100">
                  <template #default="{ $index }">
                    <el-button
                      type="danger"
                      link
                      size="small"
                      @click="removeSplit($index)"
                      :disabled="createForm.splits.length <= 2"
                    >
                      删除
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
              <el-button type="primary" link @click="addSplit" style="margin-top: 10px;">
                <el-icon><Plus /></el-icon>
                添加分录
              </el-button>
            </div>
          </el-form-item>
          <el-form-item>
            <div class="split-balance-check">
              <el-alert
                v-if="Math.abs(splitBalance) < 0.01"
                title="借贷平衡"
                type="success"
                :closable="false"
              />
              <el-alert
                v-else
                :title="`借贷不平衡，差额：¥${Math.abs(splitBalance).toFixed(2)}`"
                type="error"
                :closable="false"
              />
            </div>
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="showCreateDialog = false">取消</el-button>
          <el-button type="primary" @click="handleCreate" :loading="creating">确定</el-button>
        </template>
      </el-dialog>
    </div>
  </template>

  <script setup>
  import { ref, computed, onMounted, onUnmounted } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { Plus } from '@element-plus/icons-vue'
  import { 
    getTransactionList, 
    getTransactionDetail,
    getTransactionSplits, 
    createTransaction,
    getPendingTransactions,
    approveTransaction,
    rejectTransaction,
    updateTransaction,
    updateTransactionSplits,
    submitForApproval,
    postTransaction
  } from '@/api/transaction'
  import { getAccountTree } from '@/api/account'
  import dayjs from 'dayjs'

  const loading = ref(false)
  const splitLoading = ref(false)
  const transactionList = ref([])
  const selectedRows = ref([])
  const currentPage = ref(1)
  const pageSize = ref(10)
  const total = ref(0)
  const dateRange = ref([])
  const activeTab = ref('all')
  const statusFilter = ref('')
  const searchGuid = ref('')
  const sourceFilter = ref('')
  const pendingCount = ref(0)
  const showRejectDialog = ref(false)
  const rejectReason = ref('')

  const detailDialogVisible = ref(false)
  const currentTransaction = ref(null)
  const splitList = ref([])
  const auditLogs = ref([])

  // 创建凭证相关
  const showCreateDialog = ref(false)
  const creating = ref(false)
  const createIsEdit = ref(false)
  const createFormRef = ref(null)
  const accountTree = ref([])
  const flatAccountList = ref([])
  const currencyGuid = ref('')
  const currencyName = ref('CNY')

  const createForm = ref({
    num: '',
    postDate: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    description: '',
    currencyGuid: '',
    splits: [
      { accountGuid: '', memo: '', debit: null, credit: null },
      { accountGuid: '', memo: '', debit: null, credit: null }
    ]
  })

  const createDialogTitle = computed(() => createIsEdit.value ? '编辑凭证' : '创建会计凭证')

  const createRules = {
    postDate: [{ required: true, message: '请选择记账日期', trigger: 'blur' }],
    description: [{ required: true, message: '请输入摘要', trigger: 'blur' }],
    splits: [
      {
        validator: (rule, value, callback) => {
          if (!value || value.length < 2) {
            callback(new Error('至少需要两条分录'))
            return
          }
          for (let i = 0; i < value.length; i++) {
            if (!value[i].accountGuid) {
              callback(new Error(`第${i + 1}条分录未选择科目`))
              return
            }
          }
          const balance = value.reduce((sum, s) => {
            const debit = s.debit || 0
            const credit = s.credit || 0
            return sum + debit - credit
          }, 0)
          if (Math.abs(balance) >= 0.01) {
            callback(new Error('借贷不平衡'))
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ]
  }

  const splitBalance = computed(() => {
    return createForm.value.splits.reduce((sum, s) => {
      const debit = s.debit || 0
      const credit = s.credit || 0
      return sum + debit - credit
    }, 0)
  })

  // 扁平化账户树
  const flattenAccountTree = (tree, result = []) => {
    for (const node of tree) {
      if (!node.placeholder) {
        result.push(node)
      }
      if (node.children && node.children.length > 0) {
        flattenAccountTree(node.children, result)
      }
    }
    return result
  }

  // 加载账户树和货币
  const loadAccountTree = async () => {
    try {
      const res = await getAccountTree({ includeBalance: false })
      accountTree.value = res.data || []
      flatAccountList.value = flattenAccountTree(accountTree.value)

      // 查找CNY货币GUID（从第一个账户获取）
      if (flatAccountList.value.length > 0 && flatAccountList.value[0].commodityGuid) {
        currencyGuid.value = flatAccountList.value[0].commodityGuid
        createForm.value.currencyGuid = currencyGuid.value
      }
    } catch (error) {
      console.error('加载账户树失败:', error)
    }
  }

  const addSplit = () => {
    createForm.value.splits.push({
      accountGuid: '',
      memo: '',
      debit: null,
      credit: null
    })
  }

  const removeSplit = (index) => {
    if (createForm.value.splits.length > 2) {
      createForm.value.splits.splice(index, 1)
    }
  }

  const updateSplitAccount = (index) => {
    // 科目变更时清空金额
    createForm.value.splits[index].debit = null
    createForm.value.splits[index].credit = null
  }

  const updateSplitValue = (index) => {
    // 确保借方和贷方不能同时有值
    const split = createForm.value.splits[index]
    if (split.debit && split.debit > 0) {
      split.credit = null
    } else if (split.credit && split.credit > 0) {
      split.debit = null
    }
  }

  const resetCreateForm = () => {
    createForm.value = {
      num: '',
      postDate: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      description: '',
      currencyGuid: currencyGuid.value,
      splits: [
        { accountGuid: '', memo: '', debit: null, credit: null },
        { accountGuid: '', memo: '', debit: null, credit: null }
      ]
    }
    createIsEdit.value = false
    if (createFormRef.value) {
      createFormRef.value.clearValidate()
    }
  }

  const handleCreate = async () => {
    if (!createFormRef.value) return
    await createFormRef.value.validate(async (valid) => {
      if (!valid) return

      // 验证借贷平衡
      if (Math.abs(splitBalance.value) >= 0.01) {
        ElMessage.error('借贷不平衡，请检查分录金额')
        return
      }

      creating.value = true
      try {
        // 构建请求数据
        const splits = createForm.value.splits.map(s => {
          const value = s.debit && s.debit > 0 ? s.debit : (s.credit ? -s.credit : 0)
          return {
            accountGuid: s.accountGuid,
            memo: s.memo || '',
            value: value
          }
        })

        const data = {
          currencyGuid: createForm.value.currencyGuid,
          num: createForm.value.num || undefined,
          postDate: createForm.value.postDate,
          description: createForm.value.description,
          splits: splits
        }
        if (createIsEdit.value && currentTransaction.value && currentTransaction.value.guid) {
          await updateTransaction(currentTransaction.value.guid, data)
          ElMessage.success('凭证更新成功')
        } else {
          await createTransaction(data)
          ElMessage.success('凭证创建成功')
        }
        showCreateDialog.value = false
        resetCreateForm()
        loadList()
      } catch (error) {
        ElMessage.error(error.message || '创建凭证失败')
      } finally {
        creating.value = false
      }
    })
  }

  const debitTotal = computed(() => {
    return splitList.value
      .reduce((sum, s) => {
        const d = (typeof s.debit === 'number' ? s.debit : (s.value > 0 ? s.value : 0))
        return sum + (d || 0)
      }, 0)
  })

  const creditTotal = computed(() => {
    return splitList.value
      .reduce((sum, s) => {
        const c = (typeof s.credit === 'number' ? s.credit : (s.value < 0 ? Math.abs(s.value) : 0))
        return sum + (c || 0)
      }, 0)
  })

  const balance = computed(() => {
    return splitList.value.reduce((sum, s) => {
      if (typeof s.debit === 'number' || typeof s.credit === 'number') {
        const d = s.debit || 0
        const c = s.credit || 0
        return sum + d - c
      }
      return sum + (s.value || 0)
    }, 0)
  })

  const loadList = async () => {
    loading.value = true
    try {
      const params = {
        page: currentPage.value,
        size: pageSize.value
      }

      if (dateRange.value && dateRange.value.length === 2) {
        params.startDate = dayjs(dateRange.value[0]).format('YYYY-MM-DD')
        params.endDate = dayjs(dateRange.value[1]).format('YYYY-MM-DD')
      }

      let res
      if (activeTab.value === 'pending') {
        res = await getPendingTransactions(params)
      } else {
        res = await getTransactionList(params)
      }

      let list = res.data.records || []
      
      // 根据标签页和状态筛选
      if (activeTab.value === 'approved') {
        list = list.filter(t => t.status === 'APPROVED')
      } else if (activeTab.value === 'posted') {
        list = list.filter(t => t.status === 'POSTED')
      } else if (activeTab.value === 'pending') {
        list = list.filter(t => t.status === 'PENDING')
      }

      if (statusFilter.value) {
        list = list.filter(t => t.status === statusFilter.value)
      }
      if (sourceFilter.value) {
        list = list.filter(t => t.sourceType === sourceFilter.value)
      }

      transactionList.value = list
      total.value = res.data.total || 0

      // 更新待审核数量
      if (activeTab.value === 'all') {
        loadPendingCount()
      }
    } catch (error) {
      ElMessage.error('加载凭证列表失败')
    } finally {
      loading.value = false
    }
  }

  const loadPendingCount = async () => {
    try {
      const res = await getPendingTransactions({ page: 1, size: 1 })
      pendingCount.value = res.data.total || 0
    } catch (error) {
      // 忽略错误
    }
  }

  const onSelectionChange = (rows) => {
    selectedRows.value = rows || []
  }

  const handleBatchPost = async () => {
    if (!selectedRows.value || selectedRows.value.length === 0) {
      ElMessage.warning('请先选择要过账的凭证')
      return
    }
    const guids = selectedRows.value.map(r => r.guid)
    try {
      await ElMessageBox.confirm(`确认对所选 ${guids.length} 条凭证批量过账吗？`, '确认批量过账', { type: 'warning' })
      const res = await import('@/api/transaction').then(m => m.batchPostTransactions(guids))
      const count = res.data || 0
      ElMessage.success(`已成功过账 ${count} 条凭证（有可能部分凭证不满足过账条件）`)
      loadList()
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error(error.message || '批量过账失败')
      }
    }
  }

  const handleTabChange = () => {
    currentPage.value = 1
    statusFilter.value = ''
    loadList()
  }

  const searchByGuid = async () => {
    if (!searchGuid.value) {
      ElMessage.warning('请输入凭证 GUID')
      return
    }
    try {
      loading.value = true
      const res = await getTransactionDetail(searchGuid.value)
      if (res && res.data) {
        // 直接展示详情
        viewDetail(res.data)
      } else {
        ElMessage.warning('未找到凭证')
      }
    } catch (error) {
      ElMessage.error(error.message || '查询凭证失败')
    } finally {
      loading.value = false
    }
  }

  const handleApprove = async () => {
    try {
      await ElMessageBox.confirm('确定要审核通过该凭证吗？', '确认审核', {
        type: 'warning'
      })
      await approveTransaction(currentTransaction.value.guid)
      ElMessage.success('审核通过')
      detailDialogVisible.value = false
      loadList()
      loadPendingCount()
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error(error.message || '审核失败')
      }
    }
  }

  const handleReject = async () => {
    try {
      await rejectTransaction(currentTransaction.value.guid, rejectReason.value)
      ElMessage.success('已拒绝')
      showRejectDialog.value = false
      rejectReason.value = ''
      detailDialogVisible.value = false
      loadList()
      loadPendingCount()
    } catch (error) {
      ElMessage.error(error.message || '操作失败')
    }
  }

  const handlePost = async () => {
    try {
      await ElMessageBox.confirm('确定要过账该凭证吗？过账后不能修改。', '确认过账', {
        type: 'warning'
      })
      await postTransaction(currentTransaction.value.guid)
      ElMessage.success('过账成功')
      detailDialogVisible.value = false
      loadList()
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error(error.message || '过账失败')
      }
    }
  }

  const handleEdit = (row) => {
    // 兼容传入 ref 或直接对象，防止意外传入布尔等类型导致报错
    try {
      if (row && row.value) row = row.value
    } catch (e) {}

    if (!row || typeof row !== 'object' || !row.guid) {
      ElMessage.error('无效的凭证数据，无法编辑')
      return
    }

    // 打开创建对话框并填充数据以编辑
    createIsEdit.value = true
    showCreateDialog.value = true
    // 加载凭证详情与分录
    ;(async () => {
      try {
        const res = await getTransactionDetail(row.guid)
        const tx = res.data
        if (tx) {
          createForm.value.num = tx.num || ''
          createForm.value.postDate = tx.postDate || dayjs().format('YYYY-MM-DD HH:mm:ss')
          createForm.value.description = tx.description || ''
          createForm.value.currencyGuid = tx.currencyGuid || currencyGuid.value
        }
        // 获取分录并转换为 debit/credit 格式
        const splitsRes = await getTransactionSplits(row.guid)
        const splits = (splitsRes.data || []).map(s => {
          const debit = s.value > 0 ? s.value : null
          const credit = s.value < 0 ? Math.abs(s.value) : null
          return {
            guid: s.guid,
            accountGuid: s.accountGuid || '',
            memo: s.memo || '',
            debit: debit,
            credit: credit
          }
        })
        // 保证至少两条分录
        if (splits.length < 2) {
          while (splits.length < 2) splits.push({ accountGuid: '', memo: '', debit: null, credit: null })
        }
        createForm.value.splits = splits
        // 设置 currentTransaction 以便后续更新使用
        currentTransaction.value = row
      } catch (e) {
        ElMessage.error('加载凭证详情失败')
      }
    })()
  }

  const handleSubmit = async (row) => {
    try {
      await ElMessageBox.confirm('确定要提交审核吗？', '确认提交', {
        type: 'warning'
      })
      await submitForApproval(row.guid)
      ElMessage.success('提交成功')
      loadList()
      loadPendingCount()
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error(error.message || '提交失败')
      }
    }
  }

  const resetDetail = () => {
    currentTransaction.value = null
    splitList.value = []
    showRejectDialog.value = false
    rejectReason.value = ''
  }

  // 编辑分录相关
  const isEditingSplits = ref(false)

  const startEditSplits = () => {
    isEditingSplits.value = true
  }

  const cancelEditSplits = () => {
    isEditingSplits.value = false
    // 重新加载分录以恢复原始值
    if (currentTransaction.value) {
      viewDetail(currentTransaction.value)
    }
  }

  const onSplitDebitChange = (split) => {
    if (split.debit && split.debit > 0) {
      split.credit = null
    }
  }

  const onSplitCreditChange = (split) => {
    if (split.credit && split.credit > 0) {
      split.debit = null
    }
  }

  const saveSplits = async () => {
    // 验证借贷平衡
    const balance = splitList.value.reduce((sum, s) => {
      const d = s.debit || 0
      const c = s.credit || 0
      return sum + d - c
    }, 0)
    if (Math.abs(balance) >= 0.01) {
      ElMessage.error('借贷不平衡，无法保存')
      return
    }

      // 验证每条分录必须有科目
      for (let i = 0; i < splitList.value.length; i++) {
        const sp = splitList.value[i]
        if (!sp.accountGuid || sp.accountGuid === '') {
          ElMessage.error(`第${i + 1}条分录缺少科目，请选择科目后重试`)
          return
        }
      }

      try {
      const payloadSplits = splitList.value.map(s => {
        const value = (s.debit && s.debit > 0) ? s.debit : (s.credit ? -s.credit : 0)
        return {
          guid: s.guid,
          accountGuid: s.accountGuid,
          memo: s.memo || '',
          value: value
        }
      })

      await updateTransactionSplits(currentTransaction.value.guid, payloadSplits)
      ElMessage.success('分录保存成功')
      isEditingSplits.value = false
      // 重新加载详情
      viewDetail(currentTransaction.value)
      loadList()
      loadPendingCount()
    } catch (error) {
      ElMessage.error(error.message || '保存分录失败')
    }
  }

  const getStatusType = (status) => {
    const map = {
      'DRAFT': 'info',
      'PENDING': 'warning',
      'APPROVED': 'success',
      'POSTED': null,
      'REJECTED': 'danger'
    }
    // 返回 null 或已知类型，避免传空字符串给 el-tag 的 type prop
    return Object.prototype.hasOwnProperty.call(map, status) ? map[status] : null
  }

  const getStatusText = (status) => {
    const map = {
      'DRAFT': '草稿',
      'PENDING': '待审核',
      'APPROVED': '已审核',
      'POSTED': '已过账',
      'REJECTED': '已拒绝'
    }
    return map[status] || status || '-'
  }

  const getSourceText = (sourceType) => {
    const map = {
      'MANUAL': '手动创建',
      'RECEIPT': '收货',
      'RETURN': '退货',
      'SALES': '销售',
      'OTHER': '其他'
    }
    return map[sourceType] || sourceType || '-'
  }

  const resetFilter = () => {
    dateRange.value = []
    currentPage.value = 1
    loadList()
  }

  const viewDetail = async (row) => {
    currentTransaction.value = row
    detailDialogVisible.value = true
    splitLoading.value = true
    // 加载审计日志
    try {
      const logRes = await import('@/api/audit').then(m => m.getAuditLogs('TRANSACTION', row.guid))
      auditLogs.value = logRes.data || []
    } catch (e) {
      auditLogs.value = []
    }
    try {
      const res = await getTransactionSplits(row.guid)
      // 将分录转换为便于编辑的格式：增加 debit/credit 字段
      splitList.value = (res.data || []).map(s => {
        const obj = { ...s }
        // 如果后端返回的分录没有 accountGuid，但包含 accountCode 或 accountName，尝试从本地账户列表回填 guid
        if ((!obj.accountGuid || obj.accountGuid === '') && flatAccountList.value && flatAccountList.value.length > 0) {
          if (obj.accountCode) {
            const foundByCode = flatAccountList.value.find(a => (a.code || '').toString() === (obj.accountCode || '').toString())
            if (foundByCode) obj.accountGuid = foundByCode.guid
          }
          if ((!obj.accountGuid || obj.accountGuid === '') && obj.accountName) {
            const foundByName = flatAccountList.value.find(a => (a.name || '').toString() === (obj.accountName || '').toString())
            if (foundByName) obj.accountGuid = foundByName.guid
          }
        }
        if (typeof obj.value === 'number') {
          if (obj.value > 0) {
            obj.debit = obj.value
            obj.credit = null
          } else if (obj.value < 0) {
            obj.debit = null
            obj.credit = Math.abs(obj.value)
          } else {
            obj.debit = null
            obj.credit = null
          }
        } else {
          obj.debit = null
          obj.credit = null
        }
        return obj
      })
    } catch (error) {
      ElMessage.error('加载分录失败')
      splitList.value = []
    } finally {
      splitLoading.value = false
    }
  }

  const formatDate = (date) => {
    return date ? dayjs(date).format('YYYY-MM-DD') : '-'
  }

  const formatDateTime = (datetime) => {
    return datetime ? dayjs(datetime).format('YYYY-MM-DD HH:mm:ss') : '-'
  }

  onMounted(() => {
    loadList()
    loadAccountTree()
    loadPendingCount()
  })

  // 监听全局事件，外部（如导入/生成）触发后刷新列表
  const onTransactionsUpdated = () => {
    loadList()
    loadPendingCount()
  }
  window.addEventListener('transactions-updated', onTransactionsUpdated)

  // 在组件卸载时移除监听
  onUnmounted(() => {
    window.removeEventListener('transactions-updated', onTransactionsUpdated)
  })
  </script>

  <style scoped>
  .transaction-list {
    padding: 20px;
  }

  .toolbar {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .toolbar-controls {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .control-item {
    margin-right: 6px;
  }

  .split-summary {
    margin-top: 20px;
    padding: 15px;
    background-color: #f5f7fa;
    border-radius: 4px;
  }

  .summary-item {
    display: flex;
    justify-content: space-between;
    font-size: 16px;
    font-weight: bold;
  }

  .debit-amount {
    color: #67C23A;
    font-weight: bold;
  }

  .credit-amount {
    color: #F56C6C;
    font-weight: bold;
  }
  </style>