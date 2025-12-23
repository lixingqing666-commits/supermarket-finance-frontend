  <template>
    <div class="approval-list">
      <div class="toolbar">
        <el-radio-group v-model="statusFilter" @change="loadList">
          <el-radio-button label="">全部</el-radio-button>
          <el-radio-button label="submitted">待审批</el-radio-button>
          <el-radio-button label="approved">已通过</el-radio-button>
          <el-radio-button label="cancelled">已驳回</el-radio-button>
          <el-radio-button label="receiving">收货中</el-radio-button>
          <el-radio-button label="completed">已完成</el-radio-button>
        </el-radio-group>
        <el-button @click="loadList" style="margin-left: 10px;">刷新</el-button>
      </div>

      <el-table :data="orderList" style="margin-top: 20px;" v-loading="loading">
        <el-table-column prop="poNumber" label="订单编号" width="180" />
        <el-table-column prop="createdBy" label="创建人" width="100" />
        <el-table-column label="订单日期" width="120">
          <template #default="{ row }">
            {{ formatDate(row.orderDate) }}
          </template>
        </el-table-column>
        <el-table-column label="预计到货" width="120">
          <template #default="{ row }">
            {{ formatDate(row.expectedDate) }}
          </template>
        </el-table-column>
        <el-table-column label="总金额" width="120" align="right">
          <template #default="{ row }">
            ¥{{ formatMoney(row.totalNum, row.totalDenom) }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="notes" label="备注" />
        <el-table-column label="操作" width="180">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'submitted'"
              size="small"
              type="success"
              @click="handleApprove(row, 'approved')"
            >
              通过
            </el-button>
            <el-button
              v-if="row.status === 'submitted'"
              size="small"
              type="danger"
              @click="handleApprove(row, 'cancelled')"
            >
              驳回
            </el-button>
            <el-button
              size="small"
              type="primary"
              @click="viewDetail(row)"
            >
              查看详情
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

      <!-- 审批对话框 -->
      <el-dialog
        v-model="approvalDialogVisible"
        :title="approvalAction === 'approved' ? '审批通过' : '驳回订单'"
        width="500px"
      >
        <el-form :model="approvalForm" ref="approvalFormRef" label-width="100px">
          <el-form-item label="订单编号">
            <span>{{ currentOrder?.poNumber }}</span>
          </el-form-item>
          <el-form-item label="订单金额">
            <span style="color: #f56c6c; font-size: 18px; font-weight: bold;">
              ¥{{ formatMoney(currentOrder?.totalNum, currentOrder?.totalDenom) }}
            </span>
          </el-form-item>
          <el-form-item label="审批意见">
            <el-input
              v-model="approvalForm.notes"
              type="textarea"
              :rows="3"
              :placeholder="approvalAction === 'approved' ? '选填' : '请说明驳回原因'"
            />
          </el-form-item>
        </el-form>

        <template #footer>
          <el-button @click="approvalDialogVisible = false">取消</el-button>
          <el-button
            :type="approvalAction === 'approved' ? 'success' : 'danger'"
            @click="confirmApproval"
            :loading="approving"
          >
            确认{{ approvalAction === 'approved' ? '通过' : '驳回' }}
          </el-button>
        </template>
      </el-dialog>

      <!-- 订单详情对话框 -->
      <el-dialog v-model="detailDialogVisible" title="采购订单详情" width="900px">
        <div v-if="detailData.guid">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="订单编号">{{ detailData.poNumber }}</el-descriptions-item>
            <el-descriptions-item label="供应商">{{ detailData.vendorName || '-' }}</el-descriptions-item>
            <el-descriptions-item label="订单日期">{{ formatDate(detailData.orderDate) }}</el-descriptions-item>
            <el-descriptions-item label="预计到货日期">{{ formatDate(detailData.expectedDate) }}</el-descriptions-item>
            <el-descriptions-item label="订单状态">
              <el-tag :type="getStatusType(detailData.status)">
                {{ getStatusText(detailData.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="总金额">
              <span style="color: #f56c6c; font-weight: bold;">
                ¥{{ formatMoney(detailData.totalNum, detailData.totalDenom) }}
              </span>
            </el-descriptions-item>
            <el-descriptions-item label="创建人">{{ detailData.createdBy }}</el-descriptions-item>
            <el-descriptions-item label="备注" :span="2">{{ detailData.notes || '-' }}</el-descriptions-item>
          </el-descriptions>

          <el-divider content-position="left">订单明细</el-divider>
          <el-table :data="detailLines" border v-loading="detailLoading">
            <el-table-column type="index" label="序号" width="60" />
            <el-table-column prop="productDesc" label="商品名称" />
            <el-table-column prop="sku" label="SKU" width="150" />
            <el-table-column label="订购数量" width="120" align="right">
              <template #default="{ row }">
                {{ formatMoney(row.qtyOrderedNum, row.qtyOrderedDenom) }}
              </template>
            </el-table-column>
            <el-table-column label="已收数量" width="120" align="right">
              <template #default="{ row }">
                {{ formatMoney(row.qtyReceivedNum, row.qtyReceivedDenom) }}
              </template>
            </el-table-column>
            <el-table-column label="单价" width="120" align="right">
              <template #default="{ row }">
                ¥{{ formatMoney(row.unitPriceNum, row.unitPriceDenom) }}
              </template>
            </el-table-column>
            <el-table-column label="小计" width="120" align="right">
              <template #default="{ row }">
                ¥{{ formatMoney(row.qtyOrderedNum * row.unitPriceNum, row.qtyOrderedDenom * row.unitPriceDenom) }}
              </template>
            </el-table-column>
          </el-table>

          <el-divider content-position="left">收货记录</el-divider>
          <el-table :data="receiptList" border v-loading="receiptLoading">
            <el-table-column prop="guid" label="收货单号" width="260" />
            <el-table-column label="收货日期" width="150">
              <template #default="{ row }">
                {{ formatDateTime(row.receiptDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="receivedBy" label="收货人" width="120" />
            <el-table-column prop="notes" label="备注" />
          </el-table>
        </div>

        <template #footer>
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </template>
      </el-dialog>
    </div>
  </template>

  <script setup>
  import { ref, onMounted } from 'vue'
  import { ElMessage } from 'element-plus'
  import {
    getPurchaseOrderList,
    approvePurchaseOrder,
    getPurchaseOrderDetail,
    getOrderLines
  } from '../../../api/purchaseOrder'
  import { getReceiptList } from '../../../api/receipt'
  import dayjs from 'dayjs'

  const loading = ref(false)
  const orderList = ref([])
  const currentPage = ref(1)
  const pageSize = ref(10)
  const total = ref(0)
  const statusFilter = ref('submitted') // 默认显示待审批

  const approvalDialogVisible = ref(false)
  const approving = ref(false)
  const approvalFormRef = ref(null)
  const currentOrder = ref(null)
  const approvalAction = ref('approved') // approved 或 cancelled

  const approvalForm = ref({
    notes: ''
  })

  // 详情对话框相关
  const detailDialogVisible = ref(false)
  const detailData = ref({})
  const detailLines = ref([])
  const receiptList = ref([])
  const detailLoading = ref(false)
  const receiptLoading = ref(false)

  // 加载订单列表
  const loadList = async () => {
    loading.value = true
    try {
      const res = await getPurchaseOrderList({
        page: currentPage.value,
        size: pageSize.value,
        status: statusFilter.value || undefined
      })
      
      // 过滤掉草稿状态的订单（老板不查看草稿）
      const records = (res.data.records || []).filter(order => order.status !== 'draft')
      orderList.value = records
      total.value = records.length
    } catch (error) {
      ElMessage.error('加载订单列表失败')
    } finally {
      loading.value = false
    }
  }

  // 处理审批
  const handleApprove = (row, action) => {
    currentOrder.value = row
    approvalAction.value = action
    approvalForm.value.notes = ''
    approvalDialogVisible.value = true
  }

  // 确认审批
  const confirmApproval = async () => {
    // 如果是驳回，必须填写原因
    if (approvalAction.value === 'cancelled' && !approvalForm.value.notes) {
      ElMessage.warning('请填写驳回原因')
      return
    }

    approving.value = true
    try {
      await approvePurchaseOrder(currentOrder.value.guid, {
        status: approvalAction.value,
        notes: approvalForm.value.notes
      })

      ElMessage.success(approvalAction.value === 'approved' ? '审批通过' : '已驳回订单')
      approvalDialogVisible.value = false
      loadList()
    } catch (error) {
      ElMessage.error('审批失败')
    } finally {
      approving.value = false
    }
  }

  // 查看详情
  const viewDetail = async (row) => {
    detailDialogVisible.value = true
    detailLoading.value = true
    receiptLoading.value = true

    try {
      // 加载订单详情
      const detailRes = await getPurchaseOrderDetail(row.guid)
      detailData.value = detailRes.data || {}

      // 加载订单明细
      const linesRes = await getOrderLines(row.guid)
      detailLines.value = linesRes.data || []

      // 加载收货记录
      const receiptRes = await getReceiptList(1, 100, row.guid)
      receiptList.value = receiptRes.data?.records || []
    } catch (error) {
      ElMessage.error('加载订单详情失败')
    } finally {
      detailLoading.value = false
      receiptLoading.value = false
    }
  }

  // 格式化日期时间
  const formatDateTime = (datetime) => {
    return datetime ? dayjs(datetime).format('YYYY-MM-DD HH:mm:ss') : '-'
  }

  // 格式化日期
  const formatDate = (date) => {
    return date ? dayjs(date).format('YYYY-MM-DD') : '-'
  }

  // 格式化金额
  const formatMoney = (num, denom) => {
    if (!num || !denom) return '0.00'
    return (num / denom).toFixed(2)
  }

  // 获取状态文本
  const getStatusText = (status) => {
    const statusMap = {
      'draft': '草稿',
      'submitted': '待审批',
      'approved': '已审批',
      'receiving': '收货中',
      'completed': '已完成',
      'cancelled': '已驳回'
    }
    return statusMap[status] || status
  }

  // 获取状态标签类型
  const getStatusType = (status) => {
    const typeMap = {
      'draft': 'info',
      'submitted': 'warning',
      'approved': 'success',
      'receiving': 'primary',
      'completed': 'success',
      'cancelled': 'danger'
    }
    return typeMap[status] || 'info'
  }

  onMounted(() => {
    loadList()
  })
  </script>

  <style scoped>
  .approval-list {
    padding: 20px;
  }

  .toolbar {
    display: flex;
    align-items: center;
  }
  </style>