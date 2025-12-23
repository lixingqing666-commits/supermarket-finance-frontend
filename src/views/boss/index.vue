  <template>
    <div class="boss-layout">
      <el-header class="header">
        <div class="header-left">
          <h3>老板工作台</h3>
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
            <el-menu-item index="dashboard">
              <el-icon><Odometer /></el-icon>
              <span>数据看板</span>
            </el-menu-item>
            <el-menu-item index="approvals">
              <el-icon><CircleCheck /></el-icon>
              <span>订单审批</span>
            </el-menu-item>
            <el-menu-item index="reports">
              <el-icon><DataAnalysis /></el-icon>
              <span>财务报表</span>
            </el-menu-item>
            <el-menu-item index="cashFlow">
              <el-icon><Money /></el-icon>
              <span>现金流量</span>
            </el-menu-item>
            <el-menu-item index="users">
              <el-icon><UserFilled /></el-icon>
              <span>用户管理</span>
            </el-menu-item>
            <el-menu-item index="expenseClaims">
              <el-icon><Document /></el-icon>
              <span>员工报销</span>
            </el-menu-item>
            <el-menu-item index="employees">
              <el-icon><User /></el-icon>
              <span>员工管理</span>
            </el-menu-item>
            <el-menu-item index="currencies">
              <el-icon><Money /></el-icon>
              <span>货币管理</span>
            </el-menu-item>
          </el-menu>
        </el-aside>

        <el-main class="main">
          <Dashboard v-if="activeMenu === 'dashboard'" />
          <ApprovalList v-else-if="activeMenu === 'approvals'" />
          <ExpenseClaims v-else-if="activeMenu === 'expenseClaims'" />
          <FinancialReports v-else-if="activeMenu === 'reports'" />
          <FinancialReports v-else-if="activeMenu === 'cashFlow'" :default-tab="'cashflow'" />
          <UserManagement v-else-if="activeMenu === 'users'" />
          <EmployeeList v-else-if="activeMenu === 'employees'" />
          <CurrencyList v-else-if="activeMenu === 'currencies'" />
        </el-main>
      </el-container>
    </div>
  </template>

  <script setup>
  import { ref } from 'vue'
  import ApprovalList from './components/ApprovalList.vue'
  import Dashboard from './components/Dashboard.vue'
  import { useRouter } from 'vue-router'
  import { useUserStore } from '../../stores/user'
  import { ElMessageBox } from 'element-plus'
  import FinancialReports from './components/FinancialReports.vue'
  import UserManagement from './components/UserManagement.vue'
import CurrencyList from '../admin/CurrencyList.vue'
import EmployeeList from '../admin/EmployeeList.vue'
import ExpenseClaims from '../accountant/ExpenseClaims.vue'

  const router = useRouter()
  const userStore = useUserStore()

  const activeMenu = ref('dashboard')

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
  .boss-layout {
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
