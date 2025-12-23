  <template>
    <div class="purchase-order-list">
      <div class="toolbar">
        <el-button type="primary" @click="showCreateDialog">
          <el-icon><Plus /></el-icon>
          创建采购订单
        </el-button>
        <el-select v-model="statusFilter" placeholder="状态筛选" style="width: 150px; margin-left: 10px;" @change="loadList">
          <el-option label="全部" value="" />
          <el-option label="草稿" value="draft" />
          <el-option label="已提交" value="submitted" />
          <el-option label="已审批" value="approved" />
          <el-option label="收货中" value="receiving" />
          <el-option label="已完成" value="completed" />
        </el-select>
        <el-button @click="loadList" style="margin-left: 10px;">刷新</el-button>
      </div>

      <el-table :data="orderList" style="margin-top: 20px;" v-loading="loading">
        <el-table-column prop="poNumber" label="订单编号" width="180" />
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
        <el-table-column label="操作" width="260">
          <template #default="{ row }">
            <el-button size="small" @click="viewDetail(row)">详情</el-button>
            <el-button
              v-if="row.status === 'draft'"
              size="small"
              type="primary"
              @click="submitOrder(row)"
            >
              提交审批
            </el-button>
            <el-button
              v-if="row.status === 'draft' || row.status === 'cancelled'"
              size="small"
              @click="editOrder(row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="row.status === 'draft' || row.status === 'cancelled'"
              size="small"
              type="danger"
              @click="deleteOrder(row)"
            >
              删除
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

      <!-- 创建订单对话框 -->
      <!-- 创建 / 编辑订单对话框 -->
      <el-dialog
        v-model="createDialogVisible"
        :title="isEdit ? '编辑采购订单' : '创建采购订单'"
        width="700px"
      >
        <el-form :model="orderForm" :rules="orderRules" ref="orderFormRef" label-width="120px">
          <el-form-item label="供应商" prop="vendorGuid">
            <el-select v-model="orderForm.vendorGuid" placeholder="请选择供应商" style="width: 100%;">
              <el-option
                v-for="vendor in vendorList"
                :key="vendor.guid"
                :label="vendor.name"
                :value="vendor.guid"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="预计到货日期" prop="expectedDate">
            <el-date-picker
              v-model="orderForm.expectedDate"
              type="date"
              placeholder="选择日期"
              style="width: 100%;"
            />
          </el-form-item>
          <el-form-item label="备注" prop="notes">
            <el-input v-model="orderForm.notes" type="textarea" :rows="2" />
          </el-form-item>

          <el-divider content-position="left">订单明细</el-divider>

          <div v-for="(line, index) in orderForm.lines" :key="index" style="margin-bottom: 15px; padding: 10px; border: 1px solid #eee;">
            <el-row :gutter="10">
              <el-col :span="8">
                <el-input v-model="line.productDesc" placeholder="商品名称" />
              </el-col>
              <el-col :span="6">
                <el-input v-model="line.sku" placeholder="SKU编码" />
              </el-col>
              <el-col :span="4">
                <el-input-number v-model="line.quantity" :min="1" placeholder="数量" style="width: 100%;" />
              </el-col>
              <el-col :span="4">
                <el-input-number v-model="line.unitPrice" :min="0" :precision="2" placeholder="单价" style="width: 100%;" />
              </el-col>
              <el-col :span="2">
                <el-button type="danger" icon="Delete" circle @click="removeLine(index)" />
              </el-col>
            </el-row>
          </div>

          <el-button @click="addLine" style="width: 100%;">
            <el-icon><Plus /></el-icon>
            添加明细
          </el-button>
        </el-form>

        <template #footer>
          <el-button @click="createDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleCreate" :loading="creating">
            {{ isEdit ? '保存修改' : '创建' }}
          </el-button>
        </template>
      </el-dialog>

      <!-- 订单详情对话框 -->
      <el-dialog
        v-model="detailDialogVisible"
        title="采购订单详情"
        width="900px"
      >
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单编号">{{ detailData.poNumber }}</el-descriptions-item>
          <el-descriptions-item label="供应商">{{ detailData.vendorGuid }}</el-descriptions-item>
          <el-descriptions-item label="订单日期">
            {{ formatDate(detailData.orderDate) }}
          </el-descriptions-item>
          <el-descriptions-item label="预计到货">
            {{ formatDate(detailData.expectedDate) }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(detailData.status)">
              {{ getStatusText(detailData.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="总金额">
            ¥{{ formatMoney(detailData.totalNum, detailData.totalDenom) }}
          </el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">
            {{ detailData.notes || '-' }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider />

        <h4>订单明细</h4>
        <el-table :data="detailLines" size="small" border style="margin-top: 10px;">
          <el-table-column type="index" label="#" width="50" />
          <el-table-column prop="productDesc" label="商品名称" />
          <el-table-column prop="sku" label="SKU" width="150" />
          <el-table-column label="订购数量" width="120">
            <template #default="{ row }">{{ row.qtyOrdered }}</template>
          </el-table-column>
          <el-table-column label="已收数量" width="120">
            <template #default="{ row }">{{ row.qtyReceived }}</template>
          </el-table-column>
          <el-table-column label="单价" width="120" align="right">
            <template #default="{ row }">
              ¥{{ row.unitPrice ? row.unitPrice.toFixed(2) : '0.00' }}
            </template>
          </el-table-column>
        </el-table>

        <el-divider />

        <h4>收货记录</h4>
        <el-table :data="receiptList" size="small" border style="margin-top: 10px;">
          <el-table-column prop="guid" label="收货单号" width="260" />
          <el-table-column label="收货日期" width="150">
            <template #default="{ row }">
              {{ formatDateTime(row.receiptDate) }}
            </template>
          </el-table-column>
          <el-table-column prop="receivedBy" label="收货人" width="120" />
          <el-table-column prop="notes" label="备注" />
        </el-table>

        <template #footer>
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </template>
      </el-dialog>
    </div>
  </template>

  <script setup>
  import { ref, onMounted } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import {
    getPurchaseOrderList,
    createPurchaseOrder,
    submitPurchaseOrder,
    updatePurchaseOrder,
    deletePurchaseOrder,
    getOrderLines,
    getPurchaseOrderDetail,
  } from '../../../api/purchaseOrder'
  import { getReceiptList } from '../../../api/receipt'
  import { getVendorList } from '../../../api/vendor'
  import dayjs from 'dayjs'

  const loading = ref(false)
  const orderList = ref([])
  const currentPage = ref(1)
  const pageSize = ref(10)
  const total = ref(0)
  const statusFilter = ref('')

  const createDialogVisible = ref(false)
  const creating = ref(false)
  const orderFormRef = ref(null)
  const vendorList = ref([])
  const isEdit = ref(false)
  const editingGuid = ref('')

  const detailDialogVisible = ref(false)
  const detailData = ref({})
  const detailLines = ref([])
  const receiptList = ref([])

  const orderForm = ref({
    vendorGuid: '',
    expectedDate: '',
    notes: '',
    lines: [
      { productDesc: '', sku: '', quantity: 1, unitPrice: 0 }
    ]
  })

  const orderRules = {
    vendorGuid: [{ required: true, message: '请选择供应商', trigger: 'change' }],
    expectedDate: [{ required: true, message: '请选择预计到货日期', trigger: 'change' }]
  }

  // 加载订单列表
  const loadList = async () => {
    loading.value = true
    try {
      const res = await getPurchaseOrderList({
        page: currentPage.value,
        size: pageSize.value,
        status: statusFilter.value
      })
      orderList.value = res.data.records || []
      total.value = res.data.total || 0
    } catch (error) {
      ElMessage.error('加载订单列表失败')
    } finally {
      loading.value = false
    }
  }

  // 加载供应商列表
  const loadVendors = async () => {
    try {
      const res = await getVendorList({ current: 1, size: 100 })
      vendorList.value = res.data.records || []
    } catch (error) {
      ElMessage.error('加载供应商列表失败')
    }
  }

  // 显示创建对话框
  const showCreateDialog = () => {
    isEdit.value = false
    editingGuid.value = ''
    resetForm()
    createDialogVisible.value = true
    loadVendors()
  }

  // 添加明细行
  const addLine = () => {
    orderForm.value.lines.push({
      productDesc: '',
      sku: '',
      quantity: 1,
      unitPrice: 0
    })
  }

  // 删除明细行
  const removeLine = (index) => {
    if (orderForm.value.lines.length > 1) {
      orderForm.value.lines.splice(index, 1)
    } else {
      ElMessage.warning('至少保留一行明细')
    }
  }

  // 创建订单
  const handleCreate = async () => {
    await orderFormRef.value.validate(async (valid) => {
      if (!valid) return

      if (orderForm.value.lines.length === 0) {
        ElMessage.warning('请添加订单明细')
        return
      }

      creating.value = true
      try {
        const data = {
          ...orderForm.value,
          expectedDate: dayjs(orderForm.value.expectedDate).format('YYYY-MM-DD')
        }

        if (isEdit.value && editingGuid.value) {
          await updatePurchaseOrder(editingGuid.value, data)
          ElMessage.success('订单修改成功')
        } else {
          await createPurchaseOrder(data)
          ElMessage.success('订单创建成功')
        }

        createDialogVisible.value = false
        resetForm()
        loadList()
      } catch (error) {
        ElMessage.error(isEdit.value ? '修改订单失败' : '创建订单失败')
      } finally {
        creating.value = false
      }
    })
  }

  // 重置表单
  const resetForm = () => {
    orderForm.value = {
      vendorGuid: '',
      expectedDate: '',
      notes: '',
      lines: [{ productDesc: '', sku: '', quantity: 1, unitPrice: 0 }]
    }
  }

  // 提交订单
  const submitOrder = (row) => {
    ElMessageBox.confirm('确定要提交此订单给老板审批吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(async () => {
      try {
        await submitPurchaseOrder(row.guid)
        ElMessage.success('订单已提交审批')
        loadList()
      } catch (error) {
        ElMessage.error('提交失败')
      }
    })
  }

  // 编辑订单
  const editOrder = async (row) => {
    isEdit.value = true
    editingGuid.value = row.guid
    await loadVendors()

    try {
      const [detailRes, linesRes] = await Promise.all([
        getPurchaseOrderDetail(row.guid),
        getOrderLines(row.guid),
      ])

      const detail = detailRes.data || {}
      const lines = linesRes.data || []

      orderForm.value.vendorGuid = detail.vendorGuid || ''
      orderForm.value.expectedDate = detail.expectedDate
        ? dayjs(detail.expectedDate).toDate()
        : ''
      orderForm.value.notes = detail.notes || ''
      orderForm.value.lines = lines.map((line) => ({
        productDesc: line.productDesc,
        sku: line.sku,
        quantity: line.qtyOrdered,
        unitPrice: line.unitPrice,
      }))

      if (orderForm.value.lines.length === 0) {
        orderForm.value.lines.push({
          productDesc: '',
          sku: '',
          quantity: 1,
          unitPrice: 0,
        })
      }

      createDialogVisible.value = true
    } catch (error) {
      ElMessage.error('加载订单详情失败')
    }
  }

  // 删除订单
  const deleteOrder = (row) => {
    ElMessageBox.confirm('确定要删除此采购订单吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }).then(async () => {
      try {
        await deletePurchaseOrder(row.guid)
        ElMessage.success('删除成功')
        loadList()
      } catch (error) {
        ElMessage.error('删除失败')
      }
    })
  }

  // 查看详情
  const viewDetail = async (row) => {
    detailDialogVisible.value = true
    detailData.value = {}
    detailLines.value = []
    receiptList.value = []

    try {
      const [detailRes, linesRes, receiptRes] = await Promise.all([
        getPurchaseOrderDetail(row.guid),
        getOrderLines(row.guid),
        getReceiptList(1, 100, row.guid),
      ])

      detailData.value = detailRes.data || {}

      detailLines.value = (linesRes.data || []).map((line) => ({
        productDesc: line.productDesc,
        sku: line.sku,
        qtyOrdered: line.qtyOrdered,
        qtyReceived: line.qtyReceived,
        unitPrice: line.unitPrice,
      }))

      receiptList.value = (receiptRes.data && receiptRes.data.records) || []
    } catch (error) {
      ElMessage.error('加载订单详情失败')
    }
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
      'cancelled': '已取消'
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

  const formatDateTime = (datetime) => {
    return datetime ? dayjs(datetime).format('YYYY-MM-DD HH:mm:ss') : '-'
  }

  onMounted(() => {
    loadList()
  })
  </script>

  <style scoped>
  .purchase-order-list {
    padding: 20px;
  }

  .toolbar {
    display: flex;
    align-items: center;
  }
  </style>