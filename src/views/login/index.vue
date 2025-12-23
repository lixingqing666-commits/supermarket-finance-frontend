  <template>
    <div class="login-container">
      <div class="login-box">
        <div class="login-header">
          <h2>超市财务管理系统</h2>
          <p>基于GnuCash架构</p>
        </div>

        <el-form
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          class="login-form"
        >
          <el-form-item prop="username">
            <el-input
              v-model="loginForm.username"
              placeholder="请输入用户名"
              prefix-icon="User"
              size="large"
              clearable
            />
          </el-form-item>

          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              prefix-icon="Lock"
              size="large"
              show-password
              @keyup.enter="handleLogin"
            />
          </el-form-item>

          <el-form-item>
            <el-button
              type="primary"
              size="large"
              :loading="loading"
              @click="handleLogin"
              style="width: 100%"
            >
              登录
            </el-button>
          </el-form-item>
        </el-form>

        <div class="login-tips">
          <el-divider>测试账号</el-divider>
          <p>老板：boss / admin123</p>
          <p>采购员：purchaser / admin123</p>
          <p>会计：accountant / admin123</p>
        </div>
      </div>
    </div>
  </template>

  <script setup>
  import { ref, reactive, nextTick } from 'vue'
  import { useRouter } from 'vue-router'
  import { useUserStore } from '../../stores/user'
  import { ElMessage } from 'element-plus'

  const router = useRouter()
  const userStore = useUserStore()

  const loginFormRef = ref(null)
  const loading = ref(false)

  const loginForm = reactive({
    username: '',
    password: ''
  })

  const loginRules = {
    username: [
      { required: true, message: '请输入用户名', trigger: 'blur' }
    ],
    password: [
      { required: true, message: '请输入密码', trigger: 'blur' },
      { min: 6, message: '密码长度至少6位', trigger: 'blur' }
    ]
  }

  const handleLogin = async () => {
  await loginFormRef.value.validate(async (valid) => {
    if (!valid) return

    loading.value = true

    try {
      const result = await userStore.login(loginForm)

      if (!result.success) {
        ElMessage.error(result.message || '登录失败，请检查用户名和密码')
        loading.value = false
        return
      }

      ElMessage.success('登录成功')

      // 使用返回的role，或者从store/localStorage获取
      const role = result.role || userStore.userRole || JSON.parse(localStorage.getItem('userInfo') || '{}').role

      if (!role) {
        ElMessage.error('角色信息错误，请重新登录')
        loading.value = false
        return
      }

      // 等待store状态更新完成
      await nextTick()

      // 路由跳转，忽略重复导航的错误
      const targetPath = role === 'PURCHASER' ? '/purchaser' : role === 'ACCOUNTANT' ? '/accountant' : '/boss'
      
      router.push(targetPath).catch(err => {
        // 忽略重复导航的错误
        if (err.name !== 'NavigationDuplicated') {
          // 如果路由跳转失败，尝试使用window.location
          window.location.href = targetPath
        }
      })
    } catch (error) {
      ElMessage.error(error.message || '登录失败，请检查用户名和密码')
    } finally {
      loading.value = false
    }
  })
}
  </script>

  <style scoped>
  .login-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  }

  .login-box {
    width: 400px;
    padding: 40px;
    background: white;
    border-radius: 10px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  }

  .login-header {
    text-align: center;
    margin-bottom: 30px;
  }

  .login-header h2 {
    margin: 0 0 10px 0;
    color: #333;
    font-size: 24px;
  }

  .login-header p {
    margin: 0;
    color: #999;
    font-size: 14px;
  }

  .login-form {
    margin-top: 20px;
  }

  .login-tips {
    margin-top: 20px;
    text-align: center;
    font-size: 12px;
    color: #999;
  }

  .login-tips p {
    margin: 5px 0;
  }
  </style>