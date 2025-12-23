  <template>
    <div class="purchase-statistics">
      <el-card>
        <template #header>
          <div class="card-header">
            <span>采购统计分析</span>
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              @change="loadAllStatistics"
            />
          </div>
        </template>

        <el-tabs v-model="activeTab" @tab-change="handleTabChange">
          <!-- 按供应商统计 -->
          <el-tab-pane label="按供应商统计" name="vendor">
            <el-table :data="vendorStats" border style="width: 100%" v-loading="loading">
              <el-table-column prop="vendorName" label="供应商名称" />
              <el-table-column prop="orderCount" label="订单数量" width="120" align="center" />
              <el-table-column prop="totalAmount" label="采购金额" width="150" align="right">
                <template #default="{ row }">
                  ¥{{ row.totalAmount ? Number(row.totalAmount).toFixed(2) : '0.00' }}
                </template>
              </el-table-column>
            </el-table>
            <div class="summary" style="margin-top: 20px;">
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-statistic title="供应商总数" :value="vendorStats.length" />
                </el-col>
                <el-col :span="8">
                  <el-statistic
                    title="订单总数"
                    :value="vendorStats.reduce((sum, item) => sum + (item.orderCount || 0), 0)"
                  />
                </el-col>
                <el-col :span="8">
                  <el-statistic
                    title="采购总金额"
                    :value="vendorStats.reduce((sum, item) => sum + Number(item.totalAmount || 0), 0)"
                    prefix="¥"
                    :precision="2"
                  />
                </el-col>
              </el-row>
            </div>
          </el-tab-pane>

          <!-- 按日期统计 -->
          <el-tab-pane label="按日期统计" name="date">
            <el-table :data="dateStats" border style="width: 100%" v-loading="loading">
              <el-table-column prop="date" label="日期" width="150" />
              <el-table-column prop="orderCount" label="订单数量" width="120" align="center" />
              <el-table-column prop="totalAmount" label="采购金额" width="150" align="right">
                <template #default="{ row }">
                  ¥{{ row.totalAmount ? Number(row.totalAmount).toFixed(2) : '0.00' }}
                </template>
              </el-table-column>
            </el-table>
            <div class="summary" style="margin-top: 20px;">
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-statistic title="统计天数" :value="dateStats.length" />
                </el-col>
                <el-col :span="8">
                  <el-statistic
                    title="订单总数"
                    :value="dateStats.reduce((sum, item) => sum + (item.orderCount || 0), 0)"
                  />
                </el-col>
                <el-col :span="8">
                  <el-statistic
                    title="采购总金额"
                    :value="dateStats.reduce((sum, item) => sum + Number(item.totalAmount || 0), 0)"
                    prefix="¥"
                    :precision="2"
                  />
                </el-col>
              </el-row>
            </div>
          </el-tab-pane>

          <!-- 按状态统计 -->
          <el-tab-pane label="按状态统计" name="status">
            <el-table :data="statusStats" border style="width: 100%" v-loading="loading">
              <el-table-column prop="statusName" label="订单状态" width="150" />
              <el-table-column prop="orderCount" label="订单数量" width="120" align="center" />
              <el-table-column prop="totalAmount" label="采购金额" width="150" align="right">
                <template #default="{ row }">
                  ¥{{ row.totalAmount ? Number(row.totalAmount).toFixed(2) : '0.00' }}
                </template>
              </el-table-column>
            </el-table>
            <div class="summary" style="margin-top: 20px;">
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-statistic title="状态种类" :value="statusStats.length" />
                </el-col>
                <el-col :span="8">
                  <el-statistic
                    title="订单总数"
                    :value="statusStats.reduce((sum, item) => sum + (item.orderCount || 0), 0)"
                  />
                </el-col>
                <el-col :span="8">
                  <el-statistic
                    title="采购总金额"
                    :value="statusStats.reduce((sum, item) => sum + Number(item.totalAmount || 0), 0)"
                    prefix="¥"
                    :precision="2"
                  />
                </el-col>
              </el-row>
            </div>
          </el-tab-pane>
        </el-tabs>
      </el-card>
    </div>
  </template>

  <script setup>
  import { ref, onMounted } from 'vue'
  import { ElMessage } from 'element-plus'
  import {
    getStatisticsByVendor,
    getStatisticsByDate,
    getStatisticsByStatus
  } from '@/api/purchaseOrder'
  import dayjs from 'dayjs'

  const loading = ref(false)
  const activeTab = ref('vendor')
  const dateRange = ref([
    dayjs().subtract(30, 'day').format('YYYY-MM-DD'),
    dayjs().format('YYYY-MM-DD')
  ])

  const vendorStats = ref([])
  const dateStats = ref([])
  const statusStats = ref([])

  const loadAllStatistics = async () => {
    loading.value = true
    try {
      const [startDate, endDate] = dateRange.value || []
      await Promise.all([
        loadVendorStats(startDate, endDate),
        loadDateStats(startDate, endDate),
        loadStatusStats(startDate, endDate)
      ])
    } catch (error) {
      ElMessage.error('加载统计数据失败')
    } finally {
      loading.value = false
    }
  }

  const loadVendorStats = async (startDate, endDate) => {
    try {
      const res = await getStatisticsByVendor(startDate, endDate)
      vendorStats.value = res.data || []
    } catch (error) {
      console.error('加载供应商统计失败:', error)
    }
  }

  const loadDateStats = async (startDate, endDate) => {
    try {
      const res = await getStatisticsByDate(startDate, endDate)
      dateStats.value = res.data || []
    } catch (error) {
      console.error('加载日期统计失败:', error)
    }
  }

  const loadStatusStats = async (startDate, endDate) => {
    try {
      const res = await getStatisticsByStatus(startDate, endDate)
      statusStats.value = res.data || []
    } catch (error) {
      console.error('加载状态统计失败:', error)
    }
  }

  const handleTabChange = (tabName) => {
    // 切换标签页时不需要重新加载，数据已经在loadAllStatistics中加载了
  }

  onMounted(() => {
    loadAllStatistics()
  })
  </script>

  <style scoped>
  .purchase-statistics {
    padding: 20px;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .summary {
    padding: 20px;
    background: #f5f5f5;
    border-radius: 4px;
  }
  </style>




