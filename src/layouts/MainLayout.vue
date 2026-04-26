<template>
  <div class="main-layout flex h-full">
    <aside class="sidebar flex flex-col bg-medical-dark border-r border-medical-border transition-all duration-300" :style="{ width: isCollapse ? '64px' : '240px' }">
      <div class="sidebar-header flex items-center justify-center h-16 border-b border-medical-border">
        <template v-if="!isCollapse">
          <el-icon class="text-medical-cyan text-2xl mr-2"><Monitor /></el-icon>
          <span class="text-white font-bold text-lg">医疗设备管理</span>
        </template>
        <el-icon v-else class="text-medical-cyan text-2xl"><Monitor /></el-icon>
      </div>
      
      <el-menu
        :default-active="activeMenu"
        class="sidebar-menu flex-1 border-none bg-transparent"
        :collapse="isCollapse"
        :collapse-transition="false"
        background-color="transparent"
        text-color="#99b8d6"
        active-text-color="#3399ff"
        router
      >
        <template v-for="item in menuItems" :key="item.path">
          <el-menu-item v-if="!item.children" :index="item.path">
            <el-icon><component :is="item.icon" /></el-icon>
            <template #title>{{ item.title }}</template>
          </el-menu-item>
          <el-sub-menu v-else :index="item.path">
            <template #title>
              <el-icon><component :is="item.icon" /></el-icon>
              <span>{{ item.title }}</span>
            </template>
            <el-menu-item
              v-for="child in item.children"
              :key="child.path"
              :index="child.path"
            >
              {{ child.title }}
            </el-menu-item>
          </el-sub-menu>
        </template>
      </el-menu>
    </aside>
    
    <div class="main-content flex-1 flex flex-col overflow-hidden">
      <header class="header flex items-center justify-between h-16 px-6 bg-medical-card/50 border-b border-medical-border backdrop-blur-sm">
        <div class="header-left flex items-center gap-4">
          <el-button
            type="text"
            :icon="isCollapse ? 'Expand' : 'Fold'"
            class="text-[#99b8d6] hover:text-white"
            @click="isCollapse = !isCollapse"
          />
          <div class="breadcrumb">
            <el-breadcrumb separator="/">
              <el-breadcrumb-item :to="{ path: '/dashboard' }">首页</el-breadcrumb-item>
              <el-breadcrumb-item>{{ currentPageTitle }}</el-breadcrumb-item>
            </el-breadcrumb>
          </div>
        </div>
        
        <div class="header-right flex items-center gap-4">
          <el-badge :value="3" class="mr-2">
            <el-button type="text" class="text-[#99b8d6] hover:text-white">
              <el-icon class="text-xl"><Bell /></el-icon>
            </el-button>
          </el-badge>
          
          <el-dropdown @command="handleCommand">
            <div class="user-info flex items-center gap-2 cursor-pointer">
              <el-avatar :size="32" class="bg-medical-blue">
                <el-icon><User /></el-icon>
              </el-avatar>
              <span class="text-white">{{ userInfo?.name || '管理员' }}</span>
              <el-icon class="text-[#99b8d6]"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <el-icon class="mr-2"><User /></el-icon>个人中心
                </el-dropdown-item>
                <el-dropdown-item command="settings">
                  <el-icon class="mr-2"><Setting /></el-icon>系统设置
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">
                  <el-icon class="mr-2"><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>
      
      <main class="content flex-1 p-6 overflow-auto">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import type { UserInfo } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const isCollapse = ref(false)
const userInfo = ref<UserInfo | null>(null)

const menuItems = [
  {
    path: '/dashboard',
    title: '设备监控仪表盘',
    icon: 'Monitor'
  },
  {
    path: '/patients',
    title: '患者数据中心',
    icon: 'User'
  },
  {
    path: '/devices',
    title: '设备生命周期',
    icon: 'Setting'
  },
  {
    path: '/permissions',
    title: '权限管理',
    icon: 'Lock'
  }
]

const activeMenu = computed(() => route.path)
const currentPageTitle = computed(() => {
  const item = menuItems.find(m => route.path.startsWith(m.path))
  return item?.title || '未知页面'
})

onMounted(() => {
  userStore.restoreFromStorage()
  const storedUserInfo = localStorage.getItem('userInfo')
  if (storedUserInfo) {
    try {
      userInfo.value = JSON.parse(storedUserInfo)
    } catch (e) {
      console.error('Failed to parse userInfo')
    }
  }
})

function handleCommand(command: string) {
  switch (command) {
    case 'profile':
      break
    case 'settings':
      break
    case 'logout':
      userStore.logout()
      router.push('/login')
      break
  }
}
</script>

<style lang="scss" scoped>
.main-layout {
  ::v-deep(.el-menu-item) {
    &:hover {
      background-color: rgba(51, 153, 255, 0.1) !important;
    }
    
    &.is-active {
      background-color: rgba(51, 153, 255, 0.2) !important;
    }
  }
  
  ::v-deep(.el-sub-menu__title) {
    &:hover {
      background-color: rgba(51, 153, 255, 0.1) !important;
    }
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.header {
  backdrop-filter: blur(10px);
}

.user-info {
  padding: 4px 8px;
  border-radius: 8px;
  transition: all 0.3s ease;
  
  &:hover {
    background-color: rgba(51, 153, 255, 0.1);
  }
}

.sidebar {
  box-shadow: 4px 0 20px rgba(0, 0, 0, 0.2);
}

.sidebar-menu {
  padding: 8px 0;
}
</style>
