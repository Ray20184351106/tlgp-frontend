<template>
  <div class="register-container">
    <div class="register-card">
      <h2>用户注册</h2>
      <form @submit.prevent="handleRegister" ref="registerFormRef">
        <div class="form-item">
          <div class="input-wrapper">
            <Icon name="User" size="16px" class="input-icon" />
            <input
              v-model="registerForm.username"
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
              v-model="registerForm.password"
              type="password"
              placeholder="密码"
              :class="{ 'error': errors.password }"
            />
          </div>
          <span v-if="errors.password" class="error-message">{{ errors.password }}</span>
        </div>
        <div class="form-item">
          <div class="input-wrapper">
            <Icon name="Lock" size="16px" class="input-icon" />
            <input
              v-model="registerForm.confirmPassword"
              type="password"
              placeholder="确认密码"
              :class="{ 'error': errors.confirmPassword }"
            />
          </div>
          <span v-if="errors.confirmPassword" class="error-message">{{ errors.confirmPassword }}</span>
        </div>
        <div class="form-item">
          <button type="submit" class="btn btn-primary" :disabled="loading" style="width: 100%">
            {{ loading ? '注册中...' : '注册' }}
          </button>
        </div>
        <div class="login-link">
          <router-link to="/login">已有账号？立即登录</router-link>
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
const registerFormRef = ref(null)
const loading = ref(false)
const errors = reactive({})

const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: ''
})

const validatePass = (value) => {
  if (value === '') {
    return '请再次输入密码'
  } else if (value !== registerForm.password) {
    return '两次输入密码不一致!'
  }
  return ''
}

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, validator: validatePass, trigger: 'blur' }
  ]
}

const validateForm = () => {
  Object.keys(errors).forEach(key => delete errors[key])
  let valid = true

  if (rules.username[0].required && !registerForm.username) {
    errors.username = rules.username[0].message
    valid = false
  }
  if (rules.password[0].required && !registerForm.password) {
    errors.password = rules.password[0].message
    valid = false
  }
  if (rules.confirmPassword[0].required) {
    const errorMsg = rules.confirmPassword[0].validator(registerForm.confirmPassword)
    if (errorMsg) {
      errors.confirmPassword = errorMsg
      valid = false
    }
  }

  return valid
}

const handleRegister = async () => {
  if (!validateForm()) return

  loading.value = true
  try {
    await userStore.registerAction({
      username: registerForm.username,
      password: registerForm.password
    })
    ElMessage.success('注册成功')
    router.push('/login')
  } catch (error) {
    ElMessage.error(error.message || '注册失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register-container {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f5f5f5;
}

.register-card {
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

.login-link {
  text-align: center;
  margin-top: 20px;
}

.login-link a {
  color: #409eff;
  text-decoration: none;
  font-size: 14px;
}

.login-link a:hover {
  color: #66b1ff;
}
</style>
