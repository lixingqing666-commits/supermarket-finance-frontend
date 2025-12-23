  <template>
    <div class="purchaser-layout">
      <!-- 顶部导航栏 -->
      <el-header class="header">
        <div class="header-left">
          <h3>采购员工作台</h3>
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

      <!-- 主体内容 -->
      <el-container>
        <!-- 左侧菜单 -->
        <el-aside width="200px" class="aside">
          <el-menu
            :default-active="activeMenu"
            @select="handleMenuSelect"
          >
            <el-menu-item index="purchaseOrders">
              <el-icon><Document /></el-icon>
              <span>采购订单</span>
            </el-menu-item>
            <el-menu-item index="receipts">
              <el-icon><Goods /></el-icon>
              <span>收货管理</span>
            </el-menu-item>
            <el-menu-item index="vendors">
              <el-icon><OfficeBuilding /></el-icon>
              <span>供应商管理</span>
            </el-menu-item>
            <el-menu-item index="statistics">
              <el-icon><DataAnalysis /></el-icon>
              <span>采购统计</span>
            </el-menu-item>
          </el-menu>
        </el-aside>

        <!-- 右侧内容区 -->
        <el-main class="main">
          <div v-if="activeMenu === 'purchaseOrders'">
    <PurchaseOrderList />
         </div>
  <div v-else-if="activeMenu === 'receipts'">
    <ReceiptList />
  </div>
          <div v-else-if="activeMenu === 'vendors'">
            <VendorList />
          </div>
          <div v-else-if="activeMenu === 'statistics'">
            <PurchaseStatistics />
          </div>
        </el-main>
      </el-container>
    </div>
  </template>

  <script setup>
  import PurchaseOrderList from './components/PurchaseOrderList.vue'
  import { ref } from 'vue'
  import ReceiptList from './components/ReceiptList.vue'
  import VendorList from './components/VendorList.vue'
  import PurchaseStatistics from './components/PurchaseStatistics.vue'
  import { useRouter } from 'vue-router'
  import { useUserStore } from '../../stores/user'
  import { ElMessageBox } from 'element-plus'

  const router = useRouter()
  const userStore = useUserStore()

  const activeMenu = ref('purchaseOrders')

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
  .purchaser-layout {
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