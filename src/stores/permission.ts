import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface MenuItem {
  id: number
  name: string
  path?: string
  icon?: string
  children?: MenuItem[]
}

export interface Role {
  id: number
  name: string
  code: string
  description: string
  permissions: number[]
  status: 'active' | 'inactive'
  createTime: string
}

export interface User {
  id: number
  username: string
  name: string
  roleId: number
  status: 'active' | 'inactive'
  createTime: string
}

export const usePermissionStore = defineStore('permission', () => {
  const menuTree = ref<MenuItem[]>([
    {
      id: 1,
      name: '设备监控仪表盘',
      path: '/dashboard',
      icon: 'Monitor',
      children: [
        { id: 11, name: '实时监控', path: '/dashboard/monitor' },
        { id: 12, name: '历史数据', path: '/dashboard/history' },
        { id: 13, name: '告警管理', path: '/dashboard/alerts' }
      ]
    },
    {
      id: 2,
      name: '患者数据中心',
      path: '/patients',
      icon: 'User',
      children: [
        { id: 21, name: '患者列表', path: '/patients/list' },
        { id: 22, name: '患者详情', path: '/patients/detail' },
        { id: 23, name: '病历管理', path: '/patients/records' }
      ]
    },
    {
      id: 3,
      name: '设备生命周期',
      path: '/devices',
      icon: 'Setting',
      children: [
        { id: 31, name: '设备台账', path: '/devices/list' },
        { id: 32, name: '设备维护', path: '/devices/maintenance' },
        { id: 33, name: '设备报废', path: '/devices/scrap' }
      ]
    },
    {
      id: 4,
      name: '权限管理',
      path: '/permissions',
      icon: 'Lock',
      children: [
        { id: 41, name: '角色管理', path: '/permissions/roles' },
        { id: 42, name: '用户管理', path: '/permissions/users' },
        { id: 43, name: '菜单管理', path: '/permissions/menus' }
      ]
    }
  ])

  const roles = ref<Role[]>([
    { id: 1, name: '超级管理员', code: 'admin', description: '系统最高权限，可管理所有功能', permissions: [1, 11, 12, 13, 2, 21, 22, 23, 3, 31, 32, 33, 4, 41, 42, 43], status: 'active', createTime: '2026-01-01' },
    { id: 2, name: '医生', code: 'doctor', description: '可查看和管理患者数据、设备监控', permissions: [1, 11, 12, 2, 21, 22, 23], status: 'active', createTime: '2026-01-01' },
    { id: 3, name: '护士', code: 'nurse', description: '可查看患者数据和设备状态', permissions: [1, 11, 2, 21], status: 'active', createTime: '2026-01-01' },
    { id: 4, name: '设备管理员', code: 'device_admin', description: '可管理设备生命周期', permissions: [1, 11, 12, 13, 3, 31, 32, 33], status: 'active', createTime: '2026-01-01' },
    { id: 5, name: '访客', code: 'guest', description: '只读权限', permissions: [1, 11], status: 'inactive', createTime: '2026-02-15' }
  ])

  const users = ref<User[]>([
    { id: 1, username: 'admin', name: '系统管理员', roleId: 1, status: 'active', createTime: '2026-01-01' },
    { id: 2, username: 'doctor_wang', name: '王医生', roleId: 2, status: 'active', createTime: '2026-01-15' },
    { id: 3, username: 'doctor_li', name: '李医生', roleId: 2, status: 'active', createTime: '2026-01-20' },
    { id: 4, username: 'nurse_zhang', name: '张护士', roleId: 3, status: 'active', createTime: '2026-02-01' },
    { id: 5, username: 'tech_liu', name: '刘工程师', roleId: 4, status: 'active', createTime: '2026-02-10' }
  ])

  function getRoleById(id: number) {
    return roles.value.find(r => r.id === id)
  }

  function getUserById(id: number) {
    return users.value.find(u => u.id === id)
  }

  function updateRolePermissions(roleId: number, permissions: number[]) {
    const role = roles.value.find(r => r.id === roleId)
    if (role) {
      role.permissions = permissions
    }
  }

  function toggleRoleStatus(roleId: number) {
    const role = roles.value.find(r => r.id === roleId)
    if (role) {
      role.status = role.status === 'active' ? 'inactive' : 'active'
    }
  }

  function toggleUserStatus(userId: number) {
    const user = users.value.find(u => u.id === userId)
    if (user) {
      user.status = user.status === 'active' ? 'inactive' : 'active'
    }
  }

  function addRole(role: Omit<Role, 'id'>) {
    const maxId = Math.max(...roles.value.map(r => r.id), 0)
    roles.value.push({
      ...role,
      id: maxId + 1
    })
  }

  function addUser(user: Omit<User, 'id'>) {
    const maxId = Math.max(...users.value.map(u => u.id), 0)
    users.value.push({
      ...user,
      id: maxId + 1
    })
  }

  return {
    menuTree,
    roles,
    users,
    getRoleById,
    getUserById,
    updateRolePermissions,
    toggleRoleStatus,
    toggleUserStatus,
    addRole,
    addUser
  }
})
