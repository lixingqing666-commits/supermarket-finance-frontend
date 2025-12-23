  <template>
    <div class="financial-reports">
      <el-tabs v-model="activeTab">
        <!-- 资产负债表 -->
        <el-tab-pane label="资产负债表" name="balance">
          <el-card>
            <template #header>
              <div class="card-header">
                <span>资产负债表</span>
                <el-date-picker
                  v-model="balanceDate"
                  type="date"
                  placeholder="选择日期"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                  @change="loadBalanceSheet"
                />
                
              </div>
            </template>

            <el-table :data="balanceSheetData" border style="width: 100%">
              <el-table-column prop="category" label="类别" width="150" />
              <el-table-column prop="accountName" label="科目名称" />
              <el-table-column prop="amount" label="金额" align="right">
                <template #default="{ row }">
                  ¥{{ row.amount ? row.amount.toFixed(2) : '0.00' }}
                </template>
              </el-table-column>
            </el-table>

            <div class="summary">
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-statistic title="资产总计" :value="totalAssets" prefix="¥" :precision="2" />
                </el-col>
                <el-col :span="8">
                  <el-statistic title="负债总计" :value="totalLiabilities" prefix="¥" :precision="2" />
                </el-col>
                <el-col :span="8">
                  <el-statistic title="所有者权益" :value="totalEquity" prefix="¥" :precision="2" />
                </el-col>
              </el-row>
            </div>
          </el-card>
        </el-tab-pane>

        <!-- 损益表 -->
        <el-tab-pane label="损益表" name="income">
          <el-card>
            <template #header>
              <div class="card-header">
                <span>损益表</span>
                <el-date-picker
                  v-model="incomeDate"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                  @change="loadIncomeStatement"
                />
              </div>
            </template>

            <el-table :data="incomeStatementData" border style="width: 100%">
              <el-table-column prop="category" label="类别" width="150" />
              <el-table-column prop="accountName" label="科目名称" />
              <el-table-column prop="amount" label="金额" align="right">
                <template #default="{ row }">
                  ¥{{ row.amount ? row.amount.toFixed(2) : '0.00' }}
                </template>
              </el-table-column>
            </el-table>

            <div class="summary">
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-statistic title="营业收入" :value="totalIncome" prefix="¥" :precision="2" />
                </el-col>
                <el-col :span="8">
                  <el-statistic title="营业支出" :value="totalExpense" prefix="¥" :precision="2" />
                </el-col>
                <el-col :span="8">
                  <el-statistic
                    title="净利润"
                    :value="netProfit"
                    prefix="¥"
                    :precision="2"
                    :value-style="{ color: netProfit >= 0 ? '#67C23A' : '#F56C6C' }"
                  />
                </el-col>
              </el-row>
            </div>
          </el-card>
        </el-tab-pane>

        <!-- 现金流量表 -->
        <el-tab-pane label="现金流量表" name="cashflow">
          <el-card>
            <template #header>
              <div class="card-header">
                <span>现金流量表</span>
                <el-date-picker
                  v-model="cashFlowDate"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                  @change="loadCashFlow"
                />
                
              </div>
            </template>

            <el-table :data="cashFlowData" border style="width: 100%">
              <el-table-column prop="category" label="类别" width="200" />
              <el-table-column prop="description" label="描述" />
              <el-table-column prop="amount" label="金额" align="right">
                <template #default="{ row }">
                  ¥{{ row.amount ? row.amount.toFixed(2) : '0.00' }}
                </template>
              </el-table-column>
            </el-table>

            <div class="summary">
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-statistic title="经营活动现金流" :value="operatingCashFlow" prefix="¥" :precision="2" />
                </el-col>
                <el-col :span="8">
                  <el-statistic title="投资活动现金流" :value="investingCashFlow" prefix="¥" :precision="2" />
                </el-col>
                <el-col :span="8">
                  <el-statistic title="筹资活动现金流" :value="financingCashFlow" prefix="¥" :precision="2" />
                </el-col>
              </el-row>
            </div>
          </el-card>
        </el-tab-pane>

        <!-- 试算平衡表 -->
        <el-tab-pane label="试算平衡表" name="trialBalance">
          <el-card>
            <template #header>
              <div class="card-header">
                <span>试算平衡表</span>
                <el-date-picker
                  v-model="trialBalanceDate"
                  type="date"
                  placeholder="选择日期"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                  @change="loadTrialBalance"
                />
                
              </div>
            </template>

            <el-table :data="trialBalanceData" border style="width: 100%" v-loading="loading">
              <el-table-column prop="accountCode" label="科目编码" width="120" />
              <el-table-column prop="accountName" label="科目名称" />
              <el-table-column prop="accountType" label="科目类型" width="120" />
              <el-table-column prop="debitBalance" label="借方余额" align="right" width="150">
                <template #default="{ row }">
                  {{ row.debitBalance ? Number(row.debitBalance).toFixed(2) : '0.00' }}
                </template>
              </el-table-column>
              <el-table-column prop="creditBalance" label="贷方余额" align="right" width="150">
                <template #default="{ row }">
                  {{ row.creditBalance ? Number(row.creditBalance).toFixed(2) : '0.00' }}
                </template>
              </el-table-column>
            </el-table>

            <div class="summary">
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-statistic title="借方合计" :value="trialBalanceTotalDebit" prefix="¥" :precision="2" />
                </el-col>
                <el-col :span="8">
                  <el-statistic title="贷方合计" :value="trialBalanceTotalCredit" prefix="¥" :precision="2" />
                </el-col>
                <el-col :span="8">
                  <el-statistic
                    title="差额"
                    :value="trialBalanceDifference"
                    prefix="¥"
                    :precision="2"
                    :value-style="{ color: trialBalanceDifference === 0 ? '#67C23A' : '#F56C6C' }"
                  />
                </el-col>
              </el-row>
            </div>
          </el-card>
        </el-tab-pane>

        <!-- 分类账报表 -->
        <el-tab-pane label="分类账" name="generalLedger">
          <el-card>
            <template #header>
              <div class="card-header">
                <span>分类账报表</span>
                <el-date-picker
                  v-model="generalLedgerDate"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                  @change="loadGeneralLedger"
                />
              </div>
            </template>

            <el-collapse v-model="activeLedgerAccounts" v-loading="loading">
              <el-collapse-item
                v-for="account in generalLedgerData"
                :key="account.accountGuid"
                :title="`${account.accountCode} - ${account.accountName}`"
                :name="account.accountGuid"
              >
                <div style="margin-bottom: 10px;">
                  <el-descriptions :column="4" border size="small">
                    <el-descriptions-item label="期初余额">
                      ¥{{ account.openingBalance ? Number(account.openingBalance).toFixed(2) : '0.00' }}
                    </el-descriptions-item>
                    <el-descriptions-item label="期末余额">
                      ¥{{ account.closingBalance ? Number(account.closingBalance).toFixed(2) : '0.00' }}
                    </el-descriptions-item>
                  </el-descriptions>
                </div>
                <el-table :data="account.entries" border size="small">
                  <el-table-column prop="txNum" label="凭证号" width="120" />
                  <el-table-column prop="postDate" label="日期" width="150">
                    <template #default="{ row }">
                      {{ dayjs(row.postDate).format('YYYY-MM-DD HH:mm:ss') }}
                    </template>
                  </el-table-column>
                  <el-table-column prop="description" label="摘要" />
                  <el-table-column prop="memo" label="备注" width="150" />
                  <el-table-column prop="debitAmount" label="借方" align="right" width="120">
                    <template #default="{ row }">
                      {{ row.debitAmount ? Number(row.debitAmount).toFixed(2) : '-' }}
                    </template>
                  </el-table-column>
                  <el-table-column prop="creditAmount" label="贷方" align="right" width="120">
                    <template #default="{ row }">
                      {{ row.creditAmount ? Number(row.creditAmount).toFixed(2) : '-' }}
                    </template>
                  </el-table-column>
                  <el-table-column prop="balance" label="余额" align="right" width="120">
                    <template #default="{ row }">
                      ¥{{ row.balance ? Number(row.balance).toFixed(2) : '0.00' }}
                    </template>
                  </el-table-column>
                </el-table>
              </el-collapse-item>
            </el-collapse>
          </el-card>
        </el-tab-pane>

        <!-- 账户报表 -->
        <el-tab-pane label="账户报表" name="accountReport">
          <el-card>
            <template #header>
              <div class="card-header">
                <span>账户报表</span>
                <div style="display: flex; gap: 10px; align-items: center;">
                  <el-select
                    v-model="selectedAccountGuid"
                    placeholder="选择账户"
                    filterable
                    style="width: 300px;"
                    @change="loadAccountReport"
                  >
                    <el-option
                      v-for="account in flatAccountList"
                      :key="account.guid"
                      :label="`${account.code || ''} - ${account.name}`"
                      :value="account.guid"
                      :disabled="account.placeholder"
                    />
                  </el-select>
                  <el-date-picker
                    v-model="accountReportDate"
                    type="daterange"
                    range-separator="至"
                    start-placeholder="开始日期"
                    end-placeholder="结束日期"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                    @change="loadAccountReport"
                  />
                </div>
              </div>
            </template>

            <div v-if="!selectedAccountGuid" style="text-align: center; padding: 40px; color: #909399;">
              请选择账户查看报表
            </div>

            <div v-else>
              <el-descriptions :column="4" border style="margin-bottom: 20px;" v-loading="loading">
                <el-descriptions-item label="账户名称">{{ accountReportData.accountName }}</el-descriptions-item>
                <el-descriptions-item label="科目编码">{{ accountReportData.accountCode }}</el-descriptions-item>
                <el-descriptions-item label="期初余额">
                  ¥{{ accountReportData.openingBalance ? Number(accountReportData.openingBalance).toFixed(2) : '0.00' }}
                </el-descriptions-item>
                <el-descriptions-item label="期末余额">
                  ¥{{ accountReportData.closingBalance ? Number(accountReportData.closingBalance).toFixed(2) : '0.00' }}
                </el-descriptions-item>
              </el-descriptions>

              <el-table :data="accountReportData.transactions" border style="width: 100%">
                <el-table-column prop="txNum" label="凭证号" width="120" />
                <el-table-column prop="postDate" label="日期" width="150">
                  <template #default="{ row }">
                    {{ dayjs(row.postDate).format('YYYY-MM-DD HH:mm:ss') }}
                  </template>
                </el-table-column>
                <el-table-column prop="description" label="摘要" />
                <el-table-column prop="memo" label="备注" width="150" />
                <el-table-column prop="debitAmount" label="借方" align="right" width="120">
                  <template #default="{ row }">
                    {{ row.debitAmount ? Number(row.debitAmount).toFixed(2) : '-' }}
                  </template>
                </el-table-column>
                <el-table-column prop="creditAmount" label="贷方" align="right" width="120">
                  <template #default="{ row }">
                    {{ row.creditAmount ? Number(row.creditAmount).toFixed(2) : '-' }}
                  </template>
                </el-table-column>
                <el-table-column prop="balance" label="余额" align="right" width="120">
                  <template #default="{ row }">
                    ¥{{ row.balance ? Number(row.balance).toFixed(2) : '0.00' }}
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-card>
        </el-tab-pane>

        <!-- 账户余额报表 -->
        <el-tab-pane label="账户余额报表" name="accountBalance">
          <el-card>
            <template #header>
              <div class="card-header">
                <span>账户余额报表</span>
                <el-date-picker
                  v-model="accountBalanceDate"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                  @change="loadAccountBalance"
                />
              </div>
            </template>

            <el-table :data="accountBalanceData" border style="width: 100%" v-loading="loading">
              <el-table-column prop="accountCode" label="科目编码" width="120" />
              <el-table-column prop="accountName" label="科目名称" />
              <el-table-column prop="accountType" label="科目类型" width="120" />
              <el-table-column prop="openingBalance" label="期初余额" align="right" width="150">
                <template #default="{ row }">
                  ¥{{ row.openingBalance ? Number(row.openingBalance).toFixed(2) : '0.00' }}
                </template>
              </el-table-column>
              <el-table-column prop="debitTotal" label="借方合计" align="right" width="150">
                <template #default="{ row }">
                  ¥{{ row.debitTotal ? Number(row.debitTotal).toFixed(2) : '0.00' }}
                </template>
              </el-table-column>
              <el-table-column prop="creditTotal" label="贷方合计" align="right" width="150">
                <template #default="{ row }">
                  ¥{{ row.creditTotal ? Number(row.creditTotal).toFixed(2) : '0.00' }}
                </template>
              </el-table-column>
              <el-table-column prop="closingBalance" label="期末余额" align="right" width="150">
                <template #default="{ row }">
                  ¥{{ row.closingBalance ? Number(row.closingBalance).toFixed(2) : '0.00' }}
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-tab-pane>
      </el-tabs>
    </div>
  </template>

  <script setup>
  import { ref, computed, onMounted, watch } from 'vue'

  const props = defineProps({
    defaultTab: {
      type: String,
      default: 'balance'
    }
  })
  import {
    getBalanceSheet,
    getIncomeStatement,
    getCashFlow,
    getTrialBalance,
    getGeneralLedger,
    getAccountBalanceReport,
    getAccountReport
  } from '@/api/report'
  
  import { getAccountTree } from '@/api/account'
  import { ElMessage } from 'element-plus'
  import dayjs from 'dayjs'

  const activeTab = ref(props.defaultTab)
  const loading = ref(false)

  watch(() => props.defaultTab, (newVal) => {
    if (newVal) {
      activeTab.value = newVal
    }
  })

  // 资产负债表
  const balanceDate = ref(dayjs().format('YYYY-MM-DD'))
  const balanceSheetData = ref([])
  const balanceSheetRaw = ref(null)

  const totalAssets = computed(() => {
    return balanceSheetRaw.value?.totalAssets || 0
  })

  const totalLiabilities = computed(() => {
    return balanceSheetRaw.value?.totalLiabilities || 0
  })

  const totalEquity = computed(() => {
    return balanceSheetRaw.value?.totalEquity || 0
  })

  const loadBalanceSheet = async () => {
    try {
      const res = await getBalanceSheet(balanceDate.value)
      const data = res.data || {}
      balanceSheetRaw.value = data

      // 后端返回的是一个对象，里面有 assets/liabilities/equity 数组，这里展开成表格需要的扁平数组
      balanceSheetData.value = [
        ...(data.assets || []).map(item => ({
          category: '资产',
          accountName: item.accountName || item.name || '',
          amount: item.amount || 0,
        })),
        ...(data.liabilities || []).map(item => ({
          category: '负债',
          accountName: item.accountName || item.name || '',
          amount: item.amount || 0,
        })),
        ...(data.equity || []).map(item => ({
          category: '所有者权益',
          accountName: item.accountName || item.name || '',
          amount: item.amount || 0,
        })),
      ]
    } catch (error) {
      ElMessage.error('加载资产负债表失败')
    }
  }

  // 损益表
  const incomeDate = ref([
    dayjs().startOf('month').format('YYYY-MM-DD'),
    dayjs().format('YYYY-MM-DD')
  ])
  const incomeStatementData = ref([])
  const incomeStatementRaw = ref(null)

  const totalIncome = computed(() => incomeStatementRaw.value?.totalIncome || 0)

  const totalExpense = computed(() => incomeStatementRaw.value?.totalExpense || 0)

  const netProfit = computed(() => totalIncome.value - totalExpense.value)

  const loadIncomeStatement = async () => {
    if (!incomeDate.value || incomeDate.value.length !== 2) return
    try {
      const res = await getIncomeStatement(incomeDate.value[0], incomeDate.value[1])
      const data = res.data || {}
      incomeStatementRaw.value = data

      incomeStatementData.value = [
        ...(data.incomes || []).map(item => ({
          category: '收入',
          accountName: item.accountName || item.name || '',
          amount: item.amount || 0,
        })),
        ...(data.expenses || []).map(item => ({
          category: '支出',
          accountName: item.accountName || item.name || '',
          amount: item.amount || 0,
        })),
      ]
    } catch (error) {
      ElMessage.error('加载损益表失败')
    }
  }

  // 现金流量表
  const cashFlowDate = ref([
    dayjs().startOf('month').format('YYYY-MM-DD'),
    dayjs().format('YYYY-MM-DD')
  ])
  const cashFlowData = ref([])
  const cashFlowRaw = ref(null)

  const operatingCashFlow = computed(() => cashFlowRaw.value?.operatingCashFlow || 0)

  const investingCashFlow = computed(() => cashFlowRaw.value?.investingCashFlow || 0)

  const financingCashFlow = computed(() => cashFlowRaw.value?.financingCashFlow || 0)

  const loadCashFlow = async () => {
    if (!cashFlowDate.value || cashFlowDate.value.length !== 2) return
    try {
      const res = await getCashFlow(cashFlowDate.value[0], cashFlowDate.value[1])
      const data = res.data || {}
      cashFlowRaw.value = data

      cashFlowData.value = [
        ...(data.operatingActivities || []).map(item => ({
          category: '经营活动',
          description: item.description || item.name || '',
          amount: item.amount || 0,
        })),
        ...(data.investingActivities || []).map(item => ({
          category: '投资活动',
          description: item.description || item.name || '',
          amount: item.amount || 0,
        })),
        ...(data.financingActivities || []).map(item => ({
          category: '筹资活动',
          description: item.description || item.name || '',
          amount: item.amount || 0,
        })),
      ]
    } catch (error) {
      ElMessage.error('加载现金流量表失败')
    }
  }

  // 试算平衡表
  const trialBalanceDate = ref(dayjs().format('YYYY-MM-DD'))
  const trialBalanceData = ref([])
  const trialBalanceRaw = ref(null)

  const trialBalanceTotalDebit = computed(() => trialBalanceRaw.value?.totalDebit || 0)
  const trialBalanceTotalCredit = computed(() => trialBalanceRaw.value?.totalCredit || 0)
  const trialBalanceDifference = computed(() => trialBalanceRaw.value?.difference || 0)

  const loadTrialBalance = async () => {
    loading.value = true
    try {
      const res = await getTrialBalance(trialBalanceDate.value)
      trialBalanceRaw.value = res.data || {}
      trialBalanceData.value = res.data?.accounts || []
    } catch (error) {
      ElMessage.error('加载试算平衡表失败')
    } finally {
      loading.value = false
    }
  }

  // 分类账报表
  const generalLedgerDate = ref([
    dayjs().startOf('month').format('YYYY-MM-DD'),
    dayjs().format('YYYY-MM-DD')
  ])
  const generalLedgerData = ref([])
  const activeLedgerAccounts = ref([])

  const loadGeneralLedger = async () => {
    if (!generalLedgerDate.value || generalLedgerDate.value.length !== 2) return
    loading.value = true
    try {
      const res = await getGeneralLedger(generalLedgerDate.value[0], generalLedgerDate.value[1])
      generalLedgerData.value = res.data?.accounts || []
      // 默认展开第一个账户
      if (generalLedgerData.value.length > 0) {
        activeLedgerAccounts.value = [generalLedgerData.value[0].accountGuid]
      }
    } catch (error) {
      ElMessage.error('加载分类账失败')
    } finally {
      loading.value = false
    }
  }

  // 账户报表
  const selectedAccountGuid = ref('')
  const accountReportDate = ref([
    dayjs().subtract(30, 'day').format('YYYY-MM-DD'),
    dayjs().format('YYYY-MM-DD')
  ])
  const accountReportData = ref({
    accountName: '',
    accountCode: '',
    openingBalance: 0,
    closingBalance: 0,
    transactions: []
  })
  const accountTree = ref([])
  const flatAccountList = ref([])

  // 扁平化账户树
  const flattenAccountTree = (tree, result = []) => {
    for (const node of tree) {
      result.push(node)
      if (node.children && node.children.length > 0) {
        flattenAccountTree(node.children, result)
      }
    }
    return result
  }

  const loadAccountTree = async () => {
    try {
      const res = await getAccountTree({ includeBalance: false })
      accountTree.value = res.data || []
      flatAccountList.value = flattenAccountTree(accountTree.value)
    } catch (error) {
      console.error('加载账户树失败:', error)
    }
  }

  const loadAccountReport = async () => {
    if (!selectedAccountGuid.value) return
    if (!accountReportDate.value || accountReportDate.value.length !== 2) return
    loading.value = true
    try {
      const res = await getAccountReport(
        selectedAccountGuid.value,
        accountReportDate.value[0],
        accountReportDate.value[1]
      )
      accountReportData.value = res.data || {
        accountName: '',
        accountCode: '',
        openingBalance: 0,
        closingBalance: 0,
        transactions: []
      }
    } catch (error) {
      ElMessage.error('加载账户报表失败')
    } finally {
      loading.value = false
    }
  }

  // 账户余额报表
  const accountBalanceDate = ref([
    dayjs().startOf('month').format('YYYY-MM-DD'),
    dayjs().format('YYYY-MM-DD')
  ])
  const accountBalanceData = ref([])

  const loadAccountBalance = async () => {
    if (!accountBalanceDate.value || accountBalanceDate.value.length !== 2) return
    loading.value = true
    try {
      const res = await getAccountBalanceReport(accountBalanceDate.value[0], accountBalanceDate.value[1])
      accountBalanceData.value = res.data?.accounts || []
    } catch (error) {
      ElMessage.error('加载账户余额报表失败')
    } finally {
      loading.value = false
    }
  }

  

  onMounted(() => {
    loadBalanceSheet()
    loadIncomeStatement()
    loadCashFlow()
    loadTrialBalance()
    loadGeneralLedger()
    loadAccountBalance()
    loadAccountTree()
  })
  </script>

  <style scoped>
  .financial-reports {
    padding: 20px;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .summary {
    margin-top: 20px;
    padding: 20px;
    background-color: #f5f7fa;
    border-radius: 4px;
  }
  /* header controls */
  .card-header .header-controls {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  /* responsive: stack header elements on small screens */
  @media (max-width: 720px) {
    .card-header {
      flex-direction: column;
      align-items: stretch;
      gap: 10px;
    }
    .card-header .header-controls {
      justify-content: flex-end;
      width: 100%;
    }
  }
  </style>