<template>
  <div class="vendor-reconcile">
    <div class="toolbar" style="display:flex;gap:8px;align-items:center;">
      <el-select v-model="vendorGuid" placeholder="选择供应商" filterable style="width: 320px;">
        <el-option v-for="v in vendors" :key="v.guid" :label="v.name" :value="v.guid" />
      </el-select>
      <el-button type="primary" @click="loadReconcile">查询对账</el-button>
    </div>

    <el-card v-if="vo" style="margin-top: 16px;">
      <div style="margin-bottom: 8px;">
        <strong>供应商：</strong> {{ vo.vendorName }} （{{ vo.vendorGuid }}）
      </div>
      <el-table :data="vo.lines" style="width:100%">
        <el-table-column prop="txGuid" label="凭证GUID" width="220" />
        <el-table-column prop="receiptGuid" label="收货单" width="160" />
        <el-table-column prop="postDate" label="记账日期" width="160">
          <template #default="{ row }">
            {{ formatDate(row.postDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="description" label="摘要" />
        <el-table-column prop="payableAmount" label="应付金额" width="140">
          <template #default="{ row }">
            <span style="color: #F56C6C">{{ row.payableAmount ? row.payableAmount.toFixed(2) : '0.00' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="110" />
      </el-table>
      <div style="margin-top: 12px; text-align: right;">
        <strong>总应付：</strong> <span style="color:#F56C6C">{{ vo.totalPayable ? vo.totalPayable.toFixed(2) : '0.00' }}</span>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getVendorReconcile } from '@/api/reconcile'
import { getVendorList } from '@/api/vendor'
import dayjs from 'dayjs'

const vendors = ref([])
const vendorGuid = ref('')
const vo = ref(null)

const loadVendors = async () => {
  try {
    const res = await getVendorList({ page: 1, size: 200 })
    vendors.value = (res.data && res.data.records) ? res.data.records : (Array.isArray(res.data) ? res.data : [])
  } catch (e) {
    // ignore
  }
}

const loadReconcile = async () => {
  if (!vendorGuid.value) {
    ElMessage.warning('请选择供应商')
    return
  }
  try {
    const res = await getVendorReconcile(vendorGuid.value)
    vo.value = res.data
  } catch (e) {
    ElMessage.error('查询失败')
  }
}

const formatDate = (d) => d ? dayjs(d).format('YYYY-MM-DD') : '-'

onMounted(() => {
  loadVendors()
})
</script>

<style scoped>
.vendor-reconcile { padding: 16px; }
</style>


