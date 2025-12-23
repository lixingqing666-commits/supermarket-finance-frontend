<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <el-statistic title="待审批订单" :value="stats.pendingOrders" />
          <el-button type="primary" link @click="goToApprovals" style="margin-top: 10px;">
            查看详情
          </el-button>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <el-statistic title="本月采购金额" :value="stats.monthPurchaseAmount" prefix="¥" :precision="2" />
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <el-statistic title="本月收货金额" :value="stats.monthReceiptAmount" prefix="¥" :precision="2" />
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <el-statistic title="供应商数量" :value="stats.vendorCount" />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>最近订单</span>
          </template>
          <el-table :data="recentOrders" v-loading="loading" style="width: 100%">
            <el-table-column prop="poNumber" label="订单编号" width="180" />
            <el-table-column label="订单日期" width="120">
              <template #default="{ row }">
                {{ formatDate(row.orderDate) }}
              </template>
            </el-table-column>
            <el-table-column label="总金额" width="120" align="right">
              <template #default="{ row }">
                ¥{{ formatMoney(row.totalNum, row.totalDenom) }}
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)" size="small">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>采购统计（最近7天）</span>
          </template>
          <el-table :data="recentStats" v-loading="loading" style="width: 100%">
            <el-table-column prop="date" label="日期" width="120">
              <template #default="{ row }">
                {{ formatDate(row.date) }}
              </template>
            </el-table-column>
            <el-table-column prop="orderCount" label="订单数" width="100" align="right" />
            <el-table-column prop="totalAmount" label="采购金额" align="right">
              <template #default="{ row }">
                ¥{{ (row.totalAmount || 0).toFixed(2) }}
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getPurchaseOrderList, getStatisticsByDate } from '../../../api/purchaseOrder'
import { getVendorList } from '../../../api/vendor'
import dayjs from 'dayjs'

const router = useRouter()

const loading = ref(false)
const stats = ref({
  pendingOrders: 0,
  monthPurchaseAmount: 0,
  monthReceiptAmount: 0,
  vendorCount: 0
})
const recentOrders = ref([])
const recentStats = ref([])

const formatDate = (date) => {
  return date ? dayjs(date).format('YYYY-MM-DD') : '-'
}

const formatMoney = (num, denom) => {
  if (!num || !denom) return '0.00'
  return (num / denom).toFixed(2)
}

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

const goToApprovals = () => {
  // 通过修改URL参数来切换菜单，或者直接跳转
  // 由于是单页应用，这里可以通过emit事件通知父组件
  // 简化处理：提示用户手动切换
  ElMessage.info('请点击左侧菜单"订单审批"查看详情')
}

const loadDashboardData = async () => {
  loading.value = true
  try {
    // 加载待审批订单数量
    const pendingRes = await getPurchaseOrderList({
      current: 1,
      size: 1,
      status: 'submitted'
    })
    stats.value.pendingOrders = pendingRes.data?.total || 0

    // 加载本月采购金额
    const startDate = dayjs().startOf('month').format('YYYY-MM-DD')
    const endDate = dayjs().format('YYYY-MM-DD')
    const monthStatsRes = await getStatisticsByDate(startDate, endDate)
    const monthStats = monthStatsRes.data || []
    stats.value.monthPurchaseAmount = monthStats.reduce((sum, item) => {
      return sum + (item.totalAmount || 0)
    }, 0)

    // 加载供应商数量
    const vendorRes = await getVendorList({ current: 1, size: 1 })
    stats.value.vendorCount = vendorRes.data?.total || 0

    // 加载最近订单
    const recentRes = await getPurchaseOrderList({
      current: 1,
      size: 5,
      status: ''
    })
    recentOrders.value = (recentRes.data?.records || []).filter(order => order.status !== 'draft')

    // 加载最近7天的采购统计
    const weekStartDate = dayjs().subtract(7, 'day').format('YYYY-MM-DD')
    const weekEndDate = dayjs().format('YYYY-MM-DD')
    const weekStatsRes = await getStatisticsByDate(weekStartDate, weekEndDate)
    recentStats.value = weekStatsRes.data || []
  } catch (error) {
    ElMessage.error('加载看板数据失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadDashboardData()
})
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

.stat-card {
  text-align: center;
}

.stat-card :deep(.el-statistic__head) {
  font-size: 14px;
  color: #909399;
}

.stat-card :deep(.el-statistic__number) {
  font-size: 28px;
  font-weight: bold;
}
</style>

