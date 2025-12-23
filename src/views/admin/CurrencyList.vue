<template>
  <div class="page-currency-list">
    <div class="toolbar">
      <el-input v-model="search" placeholder="搜索代码或名称" size="small" style="width:240px" @keyup.enter="fetchList" />
      <div class="toolbar-controls">
        <el-button type="primary" size="small" @click="openCreate">新建货币</el-button>
      </div>
    </div>

    <el-table :data="list" style="width:100%" stripe size="small">
      <el-table-column prop="code" label="代码" width="120" />
      <el-table-column prop="name" label="名称" />
      <el-table-column prop="active" label="启用" width="100">
        <template #default="{ row }">
          <el-tag type="success" v-if="row.active">是</el-tag>
          <el-tag type="info" v-else>否</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180">
        <template #default="{ row }">
          <el-button type="text" size="small" @click="openEdit(row)">编辑</el-button>
          <el-button type="text" size="small" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog :title="dialogTitle" v-model="dialogVisible">
      <el-form :model="form" label-width="80px">
        <el-form-item label="代码">
          <el-input v-model="form.code" autocomplete="off" />
        </el-form-item>
        <el-form-item label="名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="form.active" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { listCurrencies, createCurrency, updateCurrency, deleteCurrency } from '@/api/currency';
import { ElMessage, ElMessageBox } from 'element-plus';

const list = ref([]);
const search = ref('');
const dialogVisible = ref(false);
const form = ref({
  guid: '',
  code: '',
  name: '',
  active: true
});

const dialogTitle = computed(() => (form.value.guid ? '编辑货币' : '新建货币'));

async function fetchList() {
  try {
    const res = await listCurrencies();
    if (res && res.data) {
      list.value = res.data;
    }
  } catch (err) {
    ElMessage.error('加载货币列表失败');
  }
}

function openCreate() {
  form.value = { guid: '', code: '', name: '', active: true };
  dialogVisible.value = true;
}

function openEdit(row) {
  form.value = { ...row };
  dialogVisible.value = true;
}

async function save() {
  try {
    if (form.value.guid) {
      await updateCurrency(form.value.guid, {
        code: form.value.code,
        name: form.value.name,
        active: form.value.active
      });
      ElMessage.success('更新成功');
    } else {
      await createCurrency({
        code: form.value.code,
        name: form.value.name,
        active: form.value.active
      });
      ElMessage.success('创建成功');
    }
    dialogVisible.value = false;
    fetchList();
  } catch (err) {
    ElMessage.error('保存失败');
  }
}

async function remove(row) {
  try {
    await ElMessageBox.confirm('确定删除该货币？', '删除确认');
    await deleteCurrency(row.guid);
    ElMessage.success('已删除');
    fetchList();
  } catch (err) {
    // cancel or error
  }
}

onMounted(() => {
  fetchList();
});
</script>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}
.toolbar-controls {
  margin-left: auto;
}
</style>


