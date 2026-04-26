<template>
  <div class="login-container flex items-center justify-center h-full">
    <div class="login-background absolute inset-0">
      <div class="medical-bg absolute inset-0 opacity-30"></div>
      <div class="grid-overlay absolute inset-0 opacity-20"></div>
    </div>
    
    <div class="login-card relative z-10 w-full max-w-md mx-4">
      <div class="medical-card p-8">
        <div class="login-header text-center mb-8">
          <div class="logo-container flex items-center justify-center mb-4">
            <div class="logo-icon w-16 h-16 rounded-full bg-gradient-to-br from-medical-blue to-medical-cyan flex items-center justify-center shadow-medical-glow">
              <el-icon class="text-white text-3xl"><Monitor /></el-icon>
            </div>
          </div>
          <h1 class="title text-2xl font-bold text-white mb-2">医疗器械管理系统</h1>
          <p class="subtitle text-[#99b8d6] text-sm">Medical Device Management System</p>
        </div>
        
        <el-form
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          class="login-form"
          @submit.prevent="handleLogin"
        >
          <el-form-item prop="username">
            <el-input
              v-model="loginForm.username"
              placeholder="请输入用户名"
              size="large"
              :prefix-icon="User"
            />
          </el-form-item>
          
          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              size="large"
              :prefix-icon="Lock"
              show-password
              @keyup.enter="handleLogin"
            />
          </el-form-item>
          
          <el-form-item>
            <div class="flex items-center justify-between">
              <el-checkbox v-model="loginForm.remember">记住我</el-checkbox>
              <el-link type="primary" :underline="false">忘记密码？</el-link>
            </div>
          </el-form-item>
          
          <el-form-item>
            <el-button
              type="primary"
              size="large"
              :loading="loading"
              class="w-full h-12 text-lg font-medium"
              @click="handleLogin"
            >
              {{ loading ? '登录中...' : '登 录' }}
            </el-button>
          </el-form-item>
        </el-form>
        
        <div class="login-footer text-center mt-6">
          <p class="text-[#6688aa] text-xs">
            <el-icon class="mr-1"><Warning /></el-icon>
            演示账号: admin / 123456
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

const loginFormRef = ref<FormInstance>()
const loading = ref(false)

const loginForm = reactive({
  username: 'admin',
  password: '123456',
  remember: true
})

const loginRules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ]
}

onMounted(() => {
  const savedUsername = localStorage.getItem('savedUsername')
  const savedPassword = localStorage.getItem('savedPassword')
  if (savedUsername && savedPassword) {
    loginForm.username = savedUsername
    loginForm.password = savedPassword
    loginForm.remember = true
  }
})

async function handleLogin() {
  if (!loginFormRef.value) return
  
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      
      setTimeout(() => {
        if (loginForm.username === 'admin' && loginForm.password === '123456') {
          const userInfo = {
            id: 1,
            username: 'admin',
            name: '系统管理员',
            role: 'admin',
            permissions: ['*']
          }
          
          userStore.setToken('mock-jwt-token-' + Date.now())
          userStore.setUserInfo(userInfo)
          localStorage.setItem('userInfo', JSON.stringify(userInfo))
          
          if (loginForm.remember) {
            localStorage.setItem('savedUsername', loginForm.username)
            localStorage.setItem('savedPassword', loginForm.password)
          } else {
            localStorage.removeItem('savedUsername')
            localStorage.removeItem('savedPassword')
          }
          
          ElMessage.success('登录成功')
          router.push('/dashboard')
        } else {
          ElMessage.error('用户名或密码错误')
        }
        loading.value = false
      }, 1000)
    }
  })
}
</script>

<style lang="scss" scoped>
.login-container {
  background: linear-gradient(135deg, #0a1628 0%, #132238 50%, #0a1628 100%);
  position: relative;
  overflow: hidden;
}

.medical-bg {
  background-image: 
    radial-gradient(circle at 20% 20%, rgba(51, 153, 255, 0.1) 0%, transparent 40%),
    radial-gradient(circle at 80% 80%, rgba(0, 204, 255, 0.1) 0%, transparent 40%),
    radial-gradient(circle at 50% 50%, rgba(0, 102, 204, 0.05) 0%, transparent 60%);
}

.grid-overlay {
  background-image: 
    linear-gradient(rgba(51, 153, 255, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(51, 153, 255, 0.03) 1px, transparent 1px);
  background-size: 50px 50px;
}

.logo-icon {
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0);
    box-shadow: 0 0 20px rgba(0, 102, 204, 0.3);
  }
  50% {
    transform: translateY(-5px);
    box-shadow: 0 0 30px rgba(0, 102, 204, 0.5);
  }
}

.login-form {
  :deep(.el-input__wrapper) {
    transition: all 0.3s ease;
    
    &:hover {
      box-shadow: 0 0 0 1px rgba(51, 153, 255, 0.3) inset !important;
    }
    
    &.is-focus {
      box-shadow: 0 0 0 1px #3399ff inset !important;
    }
  }
  
  :deep(.el-button--primary) {
    background: linear-gradient(135deg, #0066cc 0%, #3399ff 100%);
    border: none;
    transition: all 0.3s ease;
    
    &:hover {
      background: linear-gradient(135deg, #3399ff 0%, #00ccff 100%);
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(51, 153, 255, 0.3);
    }
    
    &:active {
      transform: translateY(0);
    }
  }
}
</style>
