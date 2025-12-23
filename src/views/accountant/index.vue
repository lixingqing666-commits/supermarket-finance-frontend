  <template>
    <div class="accountant-layout">
      <el-header class="header">
        <div class="header-left">
          <h3>会计工作台</h3>
        </div>
        <div class="header-right">
          <el-dropdown @command="handleCommand">
            <span class="user-dropdown">
              <el-icon><User /></el-icon>
              {{ userStore.userInfo.realName || userStore.userInfo.username }}
              <el-icon class="el-icon--right"><arrow-down /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-container>
        <el-aside width="200px" class="aside">
          <el-menu
            :default-active="activeMenu"
            @select="handleMenuSelect"
          >
            <el-menu-item index="transactions">
              <el-icon><Tickets /></el-icon>
              <span>会计凭证</span>
            </el-menu-item>
            <el-menu-item index="accounts">
              <el-icon><List /></el-icon>
              <span>科目表</span>
            </el-menu-item>
            <el-menu-item index="reports">
              <el-icon><DataAnalysis /></el-icon>
              <span>财务报表</span>
            </el-menu-item>
            <el-menu-item index="salesImport">
              <el-icon><Upload /></el-icon>
              <span>销售导入</span>
            </el-menu-item>
            <el-menu-item index="vendorReconcile">
              <el-icon><Document /></el-icon>
              <span>供应商对账</span>
            </el-menu-item>
            <el-menu-item index="expenseClaims">
              <el-icon><Document /></el-icon>
              <span>员工报销</span>
            </el-menu-item>
            <el-menu-item index="currencies">
              <el-icon><Money /></el-icon>
              <span>货币管理</span>
            </el-menu-item>
          </el-menu>
        </el-aside>

      <el-main class="main">
        <TransactionList v-if="activeMenu === 'transactions'" />
        <AccountTree v-else-if="activeMenu === 'accounts'" />
        <FinancialReports v-else-if="activeMenu === 'reports'" />
        <SalesImport v-else-if="activeMenu === 'salesImport'" />
        <VendorReconcile v-else-if="activeMenu === 'vendorReconcile'" />
        <ExpenseClaims v-else-if="activeMenu === 'expenseClaims'" />
        <CurrencyList v-else-if="activeMenu === 'currencies'" />
      </el-main>
      </el-container>
    </div>
  </template>

  <script setup>
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { useUserStore } from '../../stores/user'
  import { ElMessageBox } from 'element-plus'
  import TransactionList from './components/TransactionList.vue'
  import AccountTree from './components/AccountTree.vue'
  import FinancialReports from '../boss/components/FinancialReports.vue'
  import SalesImport from '../boss/components/SalesImport.vue'
import VendorReconcile from './components/VendorReconcile.vue'
import CurrencyList from '../admin/CurrencyList.vue'
import ExpenseClaims from './ExpenseClaims.vue'

  const router = useRouter()
  const userStore = useUserStore()

  const activeMenu = ref('transactions')

  const handleMenuSelect = (index) => {
    activeMenu.value = index
  }

  const handleCommand = (command) => {
    if (command === 'logout') {
      ElMessageBox.confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        userStore.logout()
        router.push('/login')
      })
    }
  }
  </script>

  <style scoped>
  .accountant-layout {
    height: 100vh;
    display: flex;
    flex-direction: column;
  }

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #fff;
    border-bottom: 1px solid #e6e6e6;
    padding: 0 20px;
  }

  .header-left h3 {
    margin: 0;
    color: #333;
  }

  .user-dropdown {
    display: flex;
    align-items: center;
    cursor: pointer;
    padding: 8px 12px;
    border-radius: 4px;
    transition: background 0.3s;
  }

  .user-dropdown:hover {
    background: #f5f5f5;
  }

  .aside {
    background: #fff;
    border-right: 1px solid #e6e6e6;
  }

  .main {
    background: #f5f5f5;
    padding: 20px;
  }
  </style>
