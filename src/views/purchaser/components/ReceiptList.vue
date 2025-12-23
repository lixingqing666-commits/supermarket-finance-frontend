  <template>
    <div class="receipt-list">
      <div class="toolbar">
        <el-button type="primary" @click="showCreateDialog = true">新建收货单</el-button>
        <el-button type="warning" @click="showReturnDialog = true">退货管理</el-button>
      </div>

      <el-table :data="receiptList" style="margin-top: 20px;" v-loading="loading">
        <el-table-column prop="guid" label="收货单号" width="280" />
        <el-table-column label="收货日期" width="120">
          <template #default="{ row }">
            {{ formatDate(row.receiptDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="receivedBy" label="收货人" width="120" />
        <el-table-column prop="notes" label="备注" />
        <el-table-column label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.createdAt) }}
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

      <el-dialog v-model="showCreateDialog" title="新建收货单" width="800px">
        <el-form :model="receiptForm" label-width="120px">
          <el-form-item label="采购订单">
            <el-select v-model="receiptForm.poGuid" placeholder="选择已审批的采购订单" @change="loadOrderLines">
              <el-option
                v-for="po in approvedOrders"
                :key="po.guid"
                :label="`${po.poNumber} - ${po.vendorName}`"
                :value="po.guid"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="收货日期">
            <el-date-picker
              v-model="receiptForm.receiptDate"
              type="date"
              placeholder="选择收货日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
          </el-form-item>

          <el-form-item label="备注">
            <el-input v-model="receiptForm.notes" type="textarea" :rows="3" />
          </el-form-item>

          <el-divider>收货明细</el-divider>

          <el-table :data="receiptForm.lines" border>
            <el-table-column prop="productDesc" label="商品名称" />
            <el-table-column prop="sku" label="规格" width="150" />
            <el-table-column label="订购数量" width="100">
              <template #default="{ row }">
                {{ row.qtyOrdered }}
              </template>
            </el-table-column>
            <el-table-column label="已收数量" width="100">
              <template #default="{ row }">
                {{ row.qtyReceived }}
              </template>
            </el-table-column>
            <el-table-column label="本次收货数量" width="150">
              <template #default="{ row }">
                <el-input-number
                  v-model="row.qtyReceivedNow"
                  :min="0"
                  :max="row.qtyOrdered - row.qtyReceived"
                  :precision="2"
                />
              </template>
            </el-table-column>
            <el-table-column label="批次号" width="150">
              <template #default="{ row }">
                <el-input v-model="row.batchNo" placeholder="批次号" />
              </template>
            </el-table-column>
          </el-table>
        </el-form>

        <template #footer>
          <el-button @click="showCreateDialog = false">取消</el-button>
          <el-button type="primary" @click="handleCreate">确认收货</el-button>
        </template>
      </el-dialog>

      <el-dialog v-model="showReturnDialog" title="退货管理（红字收货）" width="800px" @open="loadReceivedOrders">
        <el-form :model="returnForm" label-width="120px">
          <el-form-item label="采购订单">
            <el-select v-model="returnForm.poGuid" placeholder="选择已收货的采购订单" @change="loadReturnOrderLines">
              <el-option
                v-for="po in receivedOrders"
                :key="po.guid"
                :label="`${po.poNumber} - ${po.vendorName}`"
                :value="po.guid"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="退货日期">
            <el-date-picker
              v-model="returnForm.returnDate"
              type="date"
              placeholder="选择退货日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
          </el-form-item>

          <el-form-item label="备注">
            <el-input v-model="returnForm.notes" type="textarea" :rows="3" />
          </el-form-item>

          <el-divider>退货明细</el-divider>

          <el-table :data="returnForm.lines" border>
            <el-table-column prop="productDesc" label="商品名称" />
            <el-table-column prop="sku" label="规格" width="150" />
            <el-table-column label="订购数量" width="100">
              <template #default="{ row }">
                {{ row.qtyOrdered }}
              </template>
            </el-table-column>
            <el-table-column label="已收数量" width="100">
              <template #default="{ row }">
                {{ row.qtyReceived }}
              </template>
            </el-table-column>
            <el-table-column label="本次退货数量" width="150">
              <template #default="{ row }">
                <el-input-number
                  v-model="row.qtyReturnNow"
                  :min="0"
                  :max="row.qtyReceived"
                  :precision="2"
                />
              </template>
            </el-table-column>
            <el-table-column label="批次号" width="150">
              <template #default="{ row }">
                <el-input v-model="row.batchNo" placeholder="批次号" />
              </template>
            </el-table-column>
          </el-table>
        </el-form>

        <template #footer>
          <el-button @click="showReturnDialog = false">取消</el-button>
          <el-button type="primary" @click="handleReturn">确认退货</el-button>
        </template>
      </el-dialog>
    </div>
  </template>

  <script setup>
  import { ref, onMounted } from 'vue'
  import { ElMessage } from 'element-plus'
  import { getReceiptList, createReceipt, createReturn } from '@/api/receipt'
  import { getApprovedOrders, getReceivedOrders, getOrderLines } from '@/api/purchaseOrder'
  import dayjs from 'dayjs'

  const loading = ref(false)
  const receiptList = ref([])
  const currentPage = ref(1)
  const pageSize = ref(10)
  const total = ref(0)
  const showCreateDialog = ref(false)
  const showReturnDialog = ref(false)
  const approvedOrders = ref([])
  const receivedOrders = ref([])

  const receiptForm = ref({
    poGuid: '',
    receiptDate: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    notes: '',
    lines: []
  })

  const returnForm = ref({
    poGuid: '',
    returnDate: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    notes: '',
    lines: []
  })

  const loadList = async () => {
    loading.value = true
    try {
      const res = await getReceiptList(currentPage.value, pageSize.value)
      receiptList.value = res.data.records || []
      total.value = res.data.total || 0
    } catch (error) {
      ElMessage.error('加载收货单列表失败')
    } finally {
      loading.value = false
    }
  }

  const loadApprovedOrders = async () => {
    try {
      const res = await getApprovedOrders()
      // /purchase-orders/approved 接口返回的是 Result<List<PurchaseOrderVO>>，没有 records 包装
      approvedOrders.value = res.data || []
    } catch (error) {
      ElMessage.error('加载采购订单失败')
    }
  }

  const loadReceivedOrders = async () => {
    try {
      const res = await getReceivedOrders()
      receivedOrders.value = res.data || []
    } catch (error) {
      ElMessage.error('加载已收货订单失败')
    }
  }

  const loadOrderLines = async (poGuid) => {
    if (!poGuid) return
    try {
      const res = await getOrderLines(poGuid)
      receiptForm.value.lines = (res.data || []).map(line => ({
        poLineGuid: line.guid,
        productDesc: line.productDesc,
        sku: line.sku,
        qtyOrdered: line.qtyOrdered,
        qtyReceived: line.qtyReceived,
        qtyReceivedNow: 0,
        batchNo: ''
      }))
    } catch (error) {
      ElMessage.error('加载订单明细失败')
    }
  }

  const handleCreate = async () => {
    if (!receiptForm.value.poGuid) {
      ElMessage.warning('请选择采购订单')
      return
    }

    const validLines = receiptForm.value.lines.filter(line => line.qtyReceivedNow > 0)
    if (validLines.length === 0) {
      ElMessage.warning('请至少输入一条收货数量')
      return
    }

    try {
      const data = {
        poGuid: receiptForm.value.poGuid,
        // 强制格式化，确保带上时间部分 00:00:00
        receiptDate: dayjs(receiptForm.value.receiptDate).format('YYYY-MM-DD HH:mm:ss'),
        notes: receiptForm.value.notes,
        lines: validLines.map(line => ({
          poLineGuid: line.poLineGuid,
          qtyReceived: line.qtyReceivedNow,
          batchNo: line.batchNo
        }))
      }

      await createReceipt(data)
      ElMessage.success('收货成功')
      showCreateDialog.value = false
      receiptForm.value = {
        poGuid: '',
        receiptDate: dayjs().format('YYYY-MM-DD HH:mm:ss'),
        notes: '',
        lines: []
      }
      loadList()
    } catch (error) {
      // 显示后端返回的具体错误消息
      ElMessage.error(error.message || '收货失败')
    }
  }

  const formatDate = (date) => {
    return date ? dayjs(date).format('YYYY-MM-DD') : '-'
  }

  const loadReturnOrderLines = async (poGuid) => {
    if (!poGuid) return
    try {
      const res = await getOrderLines(poGuid)
      // 只显示已收货的明细（qtyReceived > 0）
      returnForm.value.lines = (res.data || [])
        .filter(line => line.qtyReceived > 0)
        .map(line => ({
          poLineGuid: line.guid,
          productDesc: line.productDesc,
          sku: line.sku,
          qtyOrdered: line.qtyOrdered,
          qtyReceived: line.qtyReceived,
          qtyReturnNow: 0,
          batchNo: ''
        }))
    } catch (error) {
      ElMessage.error('加载订单明细失败')
    }
  }

  const handleReturn = async () => {
    if (!returnForm.value.poGuid) {
      ElMessage.warning('请选择采购订单')
      return
    }

    const validLines = returnForm.value.lines.filter(line => line.qtyReturnNow > 0)
    if (validLines.length === 0) {
      ElMessage.warning('请至少输入一条退货数量')
      return
    }

    // 验证退货数量不超过已收数量
    for (const line of validLines) {
      if (line.qtyReturnNow > line.qtyReceived) {
        ElMessage.warning(`商品 ${line.productDesc} 的退货数量不能超过已收数量`)
        return
      }
    }

    try {
      const data = {
        poGuid: returnForm.value.poGuid,
        returnDate: dayjs(returnForm.value.returnDate).format('YYYY-MM-DD HH:mm:ss'),
        notes: returnForm.value.notes,
        lines: validLines.map(line => ({
          poLineGuid: line.poLineGuid,
          qtyReceived: line.qtyReturnNow, // 前端传入正数，后端会转为负数
          batchNo: line.batchNo
        }))
      }

      await createReturn(data)
      ElMessage.success('退货成功')
      showReturnDialog.value = false
      returnForm.value = {
        poGuid: '',
        returnDate: dayjs().format('YYYY-MM-DD HH:mm:ss'),
        notes: '',
        lines: []
      }
      loadList()
    } catch (error) {
      ElMessage.error(error.message || '退货失败')
    }
  }

  const formatDateTime = (datetime) => {
    return datetime ? dayjs(datetime).format('YYYY-MM-DD HH:mm:ss') : '-'
  }

  onMounted(() => {
    loadList()
    loadApprovedOrders()
  })
  </script>

  <style scoped>
  .receipt-list {
    padding: 20px;
  }

  .toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  </style>