<template>
  <div class="sales-import">
    <div class="toolbar">
      <el-upload
        ref="uploadRef"
        :auto-upload="false"
        :before-upload="beforeUpload"
        :on-change="handlePreviewUpload"
        :show-file-list="false"
        accept=".csv,.xls,.xlsx"
      >
        <el-button type="primary">上传 CSV 预览销售记录</el-button>
      </el-upload>
      <el-button type="success" style="margin-left: 10px;" @click="handleGenerate">为未生成凭证的销售记录生成凭证</el-button>
      <el-button type="primary" style="margin-left: 10px;" @click="() => confirmImport(true)" :disabled="previewList.length===0">保存并生成凭证</el-button>
      <el-button style="margin-left: 6px;" @click="() => confirmImport(false)" :disabled="previewList.length===0">仅保存</el-button>
    </div>

    <el-card>
      <template #header>
        <span>已上传预览（最多显示前 200 行）</span>
      </template>
      <el-table :data="previewList" v-loading="loading" style="width:100%" ref="tableRef" :row-key="row => row.guid" :default-sort="{prop:'saleDate', order:'descending'}" show-summary>
        <el-table-column type="selection" width="55" />
        <el-table-column prop="saleDate" label="销售日期" width="160">
          <template #default="{ row }">
            <el-input v-model="row.saleDate" size="small" />
          </template>
        </el-table-column>
        <el-table-column prop="totalAmount" label="金额" width="140" align="right">
          <template #default="{ row }">
            <el-input v-model.number="row.totalAmount" size="small" />
          </template>
        </el-table-column>
        <el-table-column prop="paymentMethod" label="支付方式" width="140">
          <template #default="{ row }">
            <el-input v-model="row.paymentMethod" size="small" />
          </template>
        </el-table-column>
        <el-table-column prop="description" label="备注">
          <template #default="{ row }">
            <el-input v-model="row.description" size="small" />
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { importSalesPreview, importSalesConfirm, generateSalesVouchers } from '@/api/sales'

const previewList = ref([])
const loading = ref(false)
const uploadRef = ref(null)
const tableRef = ref(null)

const beforeUpload = (file) => {
  const name = file.name.toLowerCase()
  const ok = name.endsWith('.csv') || name.endsWith('.xls') || name.endsWith('.xlsx')
  if (!ok) {
    ElMessage.error('仅支持 CSV 或 Excel (.xls/.xlsx) 文件')
  }
  return ok
}

const handlePreviewUpload = async (file) => {
  if (!file) return
  loading.value = true
  try {
    const res = await importSalesPreview(file.raw)
    previewList.value = (res.data || []).map(r => ({
      guid: r.guid,
      saleDate: r.saleDate,
      totalAmount: r.totalAmount,
      paymentMethod: r.paymentMethod || '',
      description: r.description || ''
    }))
    ElMessage.success('解析完成，已生成预览，请检查并确认后保存')
  } catch (e) {
    ElMessage.error(e.message || '解析失败')
  } finally {
    loading.value = false
    if (uploadRef.value && uploadRef.value.clearFiles) uploadRef.value.clearFiles()
  }
}

const handleGenerate = async () => {
  try {
    loading.value = true
    await generateSalesVouchers()
    ElMessage.success('凭证生成请求已提交（已为未关联凭证的销售记录创建待审核凭证）')
  } catch (e) {
    ElMessage.error(e.message || '生成凭证失败')
  } finally {
    loading.value = false
  }
}

const confirmImport = async (generate = true) => {
  // 获取选中行；如果没有选中则默认保存所有
  const selected = tableRef.value ? tableRef.value.getSelectionRows() : []
  const toSave = (selected && selected.length > 0) ? selected : previewList.value
  if (!toSave || toSave.length === 0) {
    ElMessage.warning('没有要保存的记录')
    return
  }
  try {
    loading.value = true
    await importSalesConfirm(toSave, generate)
    ElMessage.success('保存成功')
    previewList.value = []
    // 通知会计凭证列表刷新
    window.dispatchEvent(new Event('transactions-updated'))
  } catch (e) {
    ElMessage.error(e.message || '保存失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.sales-import {
  padding: 20px;
}
.toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}
</style>


