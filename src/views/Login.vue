<template>
  <div class="login-container">
    <div class="login-card">
      <h2>用户登录</h2>
      <form @submit.prevent="handleLogin" ref="loginFormRef">
        <div class="form-item">
          <div class="input-wrapper">
            <Icon name="User" size="16px" class="input-icon" />
            <input
              v-model="loginForm.username"
              type="text"
              placeholder="用户名"
              :class="{ 'error': errors.username }"
            />
          </div>
          <span v-if="errors.username" class="error-message">{{ errors.username }}</span>
        </div>
        <div class="form-item">
          <div class="input-wrapper">
            <Icon name="Lock" size="16px" class="input-icon" />
            <input
              v-model="loginForm.password"
              type="password"
              placeholder="密码"
              :class="{ 'error': errors.password }"
            />
          </div>
          <span v-if="errors.password" class="error-message">{{ errors.password }}</span>
        </div>
        <div class="form-item">
          <button type="submit" class="btn btn-primary" :disabled="loading" style="width: 100%">
            {{ loading ? '登录中...' : '登录' }}
          </button>
        </div>
        <div class="register-link">
          <router-link to="/register">还没有账号？立即注册</router-link>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { ElMessage } from '@/utils/message'
import Icon from '@/components/icons/Icon.vue'

const router = useRouter()
const userStore = useUserStore()
const loginFormRef = ref(null)
const loading = ref(false)
const errors = reactive({})

const loginForm = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
}

const validateForm = () => {
  Object.keys(errors).forEach(key => delete errors[key])
  let valid = true

  if (rules.username[0].required && !loginForm.username) {
    errors.username = rules.username[0].message
    valid = false
  }
  if (rules.password[0].required && !loginForm.password) {
    errors.password = rules.password[0].message
    valid = false
  }

  return valid
}

const handleLogin = async () => {
  if (!validateForm()) return

  loading.value = true
  try {
    console.log('登录请求参数:', loginForm)
    const res = await userStore.loginAction(loginForm)
    // 保存用户名到localStorage
    localStorage.setItem('username', loginForm.username)
    ElMessage.success('登录成功')
    router.push('/home')
  } catch (error) {
    console.error('登录错误:', error)
    if (error.response) {
      // 显示后端返回的具体错误信息
      ElMessage.error(error.response.data.message || '登录失败')
    } else {
      ElMessage.error(error.message || '登录失败')
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f5f5f5;
}

.login-card {
  width: 400px;
  padding: 40px;
  background: white;
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

h2 {
  text-align: center;
  margin-bottom: 30px;
  color: #303133;
}

.form-item {
  margin-bottom: 20px;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 12px;
  color: #909399;
  z-index: 1;
}

.input-wrapper input {
  width: 100%;
  padding: 10px 15px 10px 40px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.3s;
}

.input-wrapper input:focus {
  border-color: #409eff;
}

.input-wrapper input.error {
  border-color: #f56c6c;
}

.error-message {
  display: block;
  color: #f56c6c;
  font-size: 12px;
  margin-top: 5px;
}

.btn {
  padding: 12px 20px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-primary {
  background: #409eff;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #66b1ff;
}

.btn-primary:disabled {
  background: #a0cfff;
  cursor: not-allowed;
}

.register-link {
  text-align: center;
  margin-top: 20px;
}

.register-link a {
  color: #409eff;
  text-decoration: none;
  font-size: 14px;
}

.register-link a:hover {
  color: #66b1ff;
}
</style>
