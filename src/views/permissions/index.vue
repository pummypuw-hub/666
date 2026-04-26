<template>
  <div class="permissions-container">
    <div class="page-header mb-6">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold text-white mb-1">权限管理</h2>
          <p class="text-[#99b8d6] text-sm">Permission Management - RBAC 角色权限访问控制</p>
        </div>
      </div>
    </div>
    
    <div class="permissions-card medical-card">
      <el-tabs v-model="activeTab" class="permissions-tabs">
        <el-tab-pane label="角色管理" name="roles">
          <div class="p-5">
            <div class="roles-layout grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div class="role-tree-panel lg:col-span-1">
                <div class="panel-header flex items-center justify-between mb-4">
                  <h4 class="text-white font-medium flex items-center gap-2">
                    <el-icon class="text-medical-cyan"><UserFilled /></el-icon>
                    角色列表
                  </h4>
                  <el-button type="primary" size="small" :icon="Plus" @click="handleAddRole">
                    新增角色
                  </el-button>
                </div>
                
                <div class="role-list space-y-2">
                  <div
                    v-for="role in roles"
                    :key="role.id"
                    class="role-item p-4 rounded-lg cursor-pointer transition-all duration-300"
                    :class="{ 'bg-medical-blue/20 border border-medical-blue/50': selectedRole?.id === role.id, 'bg-medical-card border border-medical-border hover:border-medical-blue/30': selectedRole?.id !== role.id }"
                    @click="selectRole(role)"
                  >
                    <div class="flex items-start justify-between">
                      <div class="flex-1">
                        <div class="flex items-center gap-2 mb-1">
                          <span class="text-white font-medium">{{ role.name }}</span>
                          <el-tag :type="role.status === 'active' ? 'success' : 'info'" size="mini" effect="plain">
                            {{ role.status === 'active' ? '启用' : '禁用' }}
                          </el-tag>
                        </div>
                        <div class="text-xs text-[#6688aa] mb-2">{{ role.description }}</div>
                        <div class="text-xs text-[#99b8d6]">
                          <el-icon class="mr-1"><User /></el-icon>
                          {{ getUserCountByRole(role.id) }} 个用户
                          <span class="mx-2">|</span>
                          <el-icon class="mr-1"><Lock /></el-icon>
                          {{ role.permissions.length }} 个权限
                        </div>
                      </div>
                      <el-dropdown @command="(cmd: string) => handleRoleCommand(cmd, role)">
                        <el-button type="text" class="text-[#99b8d6]">
                          <el-icon><MoreFilled /></el-icon>
                        </el-button>
                        <template #dropdown>
                          <el-dropdown-menu>
                            <el-dropdown-item command="edit">
                              <el-icon class="mr-1"><Edit /></el-icon>编辑
                            </el-dropdown-item>
                            <el-dropdown-item command="copy">
                              <el-icon class="mr-1"><CopyDocument /></el-icon>复制角色
                            </el-dropdown-item>
                            <el-dropdown-item :command="role.status === 'active' ? 'disable' : 'enable'">
                              <el-icon class="mr-1"><SwitchButton /></el-icon>
                              {{ role.status === 'active' ? '禁用' : '启用' }}
                            </el-dropdown-item>
                            <el-dropdown-item command="delete" divided>
                              <el-icon class="mr-1"><Delete /></el-icon>删除
                            </el-dropdown-item>
                          </el-dropdown-menu>
                        </template>
                      </el-dropdown>
                    </div>
                  </div>
                </div>
              </div>
              
              <div class="role-detail-panel lg:col-span-2">
                <div v-if="selectedRole" class="role-detail">
                  <div class="detail-header flex items-center justify-between mb-6 pb-4 border-b border-medical-border">
                    <div>
                      <h4 class="text-xl font-bold text-white mb-1">
                        {{ selectedRole.name }}
                        <el-tag :type="selectedRole.status === 'active' ? 'success' : 'info'" size="small" class="ml-2">
                          {{ selectedRole.status === 'active' ? '启用' : '禁用' }}
                        </el-tag>
                      </h4>
                      <p class="text-[#99b8d6] text-sm">{{ selectedRole.description }}</p>
                    </div>
                    <div class="flex items-center gap-2">
                      <el-button type="primary" size="small" :icon="Edit" @click="handleEditRole(selectedRole)">
                        编辑角色
                      </el-button>
                      <el-button type="success" size="small" :icon="Check" @click="savePermissions">
                        保存权限
                      </el-button>
                    </div>
                  </div>
                  
                  <div class="permission-tree-section">
                    <div class="flex items-center justify-between mb-4">
                      <h5 class="text-white font-medium flex items-center gap-2">
                        <el-icon class="text-medical-cyan"><Menu /></el-icon>
                        权限配置
                      </h5>
                      <div class="flex items-center gap-2">
                        <el-button type="primary" link size="small" @click="expandAll">
                          全部展开
                        </el-button>
                        <el-button type="info" link size="small" @click="collapseAll">
                          全部折叠
                        </el-button>
                        <el-button type="success" link size="small" @click="selectAllPermissions">
                          全选
                        </el-button>
                        <el-button type="warning" link size="small" @click="clearAllPermissions">
                          清空
                        </el-button>
                      </div>
                    </div>
                    
                    <div class="permission-tree-wrapper medical-card p-4">
                      <el-tree
                        ref="permissionTreeRef"
                        :data="permissionTree"
                        show-checkbox
                        node-key="id"
                        :default-expanded-keys="defaultExpandedKeys"
                        :default-checked-keys="selectedPermissions"
                        :props="{ label: 'name', children: 'children' }"
                        :expand-on-click-node="false"
                        @check="handlePermissionCheck"
                      >
                        <template #default="{ node, data }">
                          <div class="permission-node flex items-center gap-2">
                            <el-icon v-if="data.icon" class="text-medical-cyan">
                              <component :is="data.icon" />
                            </el-icon>
                            <span class="text-white">{{ node.label }}</span>
                            <el-tag v-if="data.children && data.children.length > 0" type="info" size="mini" effect="plain">
                              {{ data.children.length }} 项
                            </el-tag>
                          </div>
                        </template>
                      </el-tree>
                    </div>
                    
                    <div class="selected-permissions mt-4">
                      <div class="text-[#99b8d6] text-sm mb-2">
                        已选择 <span class="text-medical-cyan font-bold">{{ checkedPermissions.length }}</span> 个权限
                      </div>
                      <div class="flex flex-wrap gap-2">
                        <el-tag
                          v-for="perm in checkedPermissionsPreview"
                          :key="perm.id"
                          type="primary"
                          size="small"
                          effect="plain"
                          closable
                          @close="removePermission(perm.id)"
                        >
                          {{ perm.name }}
                        </el-tag>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div v-else class="empty-state flex flex-col items-center justify-center py-20 text-[#6688aa]">
                  <el-icon class="text-5xl mb-4"><FolderOpened /></el-icon>
                  <p class="text-lg">请选择一个角色查看详情</p>
                  <p class="text-sm mt-1">点击左侧角色列表中的任意角色</p>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="用户管理" name="users">
          <div class="p-5">
            <div class="filter-bar flex items-center justify-between mb-4">
              <div class="flex items-center gap-3">
                <el-input
                  v-model="userSearchKeyword"
                  placeholder="搜索用户名、姓名..."
                  clearable
                  :prefix-icon="Search"
                  style="width: 280px"
                />
                <el-select
                  v-model="userRoleFilter"
                  placeholder="角色筛选"
                  clearable
                  style="width: 160px"
                >
                  <el-option
                    v-for="role in roles"
                    :key="role.id"
                    :label="role.name"
                    :value="role.id"
                  />
                </el-select>
              </div>
              <el-button type="primary" :icon="Plus" @click="handleAddUser">
                新增用户
              </el-button>
            </div>
            
            <el-table :data="filteredUsers" style="width: 100%" stripe>
              <el-table-column prop="id" label="ID" width="80" align="center" />
              <el-table-column prop="username" label="用户名" width="150">
                <template #default="{ row }">
                  <div class="flex items-center gap-3">
                    <el-avatar :size="36" class="bg-medical-blue/20">
                      <el-icon class="text-medical-blue"><User /></el-icon>
                    </el-avatar>
                    <div>
                      <div class="text-white font-medium">{{ row.username }}</div>
                      <div class="text-xs text-[#6688aa]">{{ row.name }}</div>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="roleId" label="角色" width="150">
                <template #default="{ row }">
                  <el-tag type="primary" size="small" effect="plain">
                    {{ getRoleNameById(row.roleId) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="row.status === 'active' ? 'success' : 'info'" size="small" effect="dark">
                    {{ row.status === 'active' ? '启用' : '禁用' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="createTime" label="创建时间" width="160">
                <template #default="{ row }">
                  <span class="text-[#99b8d6]">{{ row.createTime }}</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="200" align="center">
                <template #default="{ row }">
                  <el-button type="primary" link size="small" @click="handleEditUser(row)">
                    编辑
                  </el-button>
                  <el-button type="warning" link size="small" @click="handleResetPassword(row)">
                    重置密码
                  </el-button>
                  <el-button
                    :type="row.status === 'active' ? 'info' : 'success'"
                    link
                    size="small"
                    @click="handleToggleUserStatus(row)"
                  >
                    {{ row.status === 'active' ? '禁用' : '启用' }}
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
    
    <el-dialog
      v-model="roleDialogVisible"
      :title="isEditRole ? '编辑角色' : '新增角色'"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="roleFormRef"
        :model="roleForm"
        :rules="roleFormRules"
        label-width="100px"
      >
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="roleForm.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色标识" prop="code">
          <el-input v-model="roleForm.code" placeholder="请输入角色标识（英文）" :disabled="isEditRole" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="roleForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入角色描述"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="roleForm.status">
            <el-radio value="active">启用</el-radio>
            <el-radio value="inactive">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="roleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitRoleForm">确定</el-button>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="userDialogVisible"
      :title="isEditUser ? '编辑用户' : '新增用户'"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="userFormRef"
        :model="userForm"
        :rules="userFormRules"
        label-width="100px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="userForm.username" placeholder="请输入用户名" :disabled="isEditUser" />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="userForm.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item v-if="!isEditUser" label="密码" prop="password">
          <el-input v-model="userForm.password" type="password" placeholder="请输入密码" show-password />
        </el-form-item>
        <el-form-item label="角色" prop="roleId">
          <el-select v-model="userForm.roleId" placeholder="请选择角色" style="width: 100%">
            <el-option
              v-for="role in roles"
              :key="role.id"
              :label="role.name"
              :value="role.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="userForm.status">
            <el-radio value="active">启用</el-radio>
            <el-radio value="inactive">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="userDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitUserForm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { usePermissionStore } from '@/stores/permission'
import type { Role, User, MenuItem } from '@/stores/permission'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'

const permissionStore = usePermissionStore()

const activeTab = ref('roles')
const selectedRole = ref<Role | null>(null)
const permissionTreeRef = ref()
const checkedPermissions = ref<number[]>([])

const roleDialogVisible = ref(false)
const userDialogVisible = ref(false)
const isEditRole = ref(false)
const isEditUser = ref(false)

const roleFormRef = ref<FormInstance>()
const userFormRef = ref<FormInstance>()

const userSearchKeyword = ref('')
const userRoleFilter = ref<number | null>(null)

const defaultExpandedKeys = computed(() => permissionStore.menuTree.map(m => m.id))

const selectedPermissions = computed(() => selectedRole.value?.permissions || [])

const roles = computed(() => permissionStore.roles)
const users = computed(() => permissionStore.users)

const permissionTree = computed(() => permissionStore.menuTree)

const filteredUsers = computed(() => {
  let result = users.value
  
  if (userSearchKeyword.value) {
    const keyword = userSearchKeyword.value.toLowerCase()
    result = result.filter(u => 
      u.username.toLowerCase().includes(keyword) ||
      u.name.toLowerCase().includes(keyword)
    )
  }
  
  if (userRoleFilter.value !== null) {
    result = result.filter(u => u.roleId === userRoleFilter.value)
  }
  
  return result
})

const checkedPermissionsPreview = computed(() => {
  const allPerms: MenuItem[] = []
  function flatten(items: MenuItem[]) {
    items.forEach(item => {
      allPerms.push(item)
      if (item.children) {
        flatten(item.children)
      }
    })
  }
  flatten(permissionTree.value)
  
  return allPerms.filter(p => checkedPermissions.value.includes(p.id)).slice(0, 10)
})

const roleForm = reactive({
  name: '',
  code: '',
  description: '',
  status: 'active' as 'active' | 'inactive',
  permissions: [] as number[]
})

const userForm = reactive({
  username: '',
  name: '',
  password: '',
  roleId: null as number | null,
  status: 'active' as 'active' | 'inactive'
})

const roleFormRules: FormRules = {
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入角色标识', trigger: 'blur' }]
}

const userFormRules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  roleId: [{ required: true, message: '请选择角色', trigger: 'change' }]
}

function selectRole(role: Role) {
  selectedRole.value = role
  checkedPermissions.value = [...role.permissions]
}

function getUserCountByRole(roleId: number) {
  return users.value.filter(u => u.roleId === roleId).length
}

function getRoleNameById(roleId: number) {
  const role = roles.value.find(r => r.id === roleId)
  return role?.name || '未知角色'
}

function handleRoleCommand(command: string, role: Role) {
  switch (command) {
    case 'edit':
      handleEditRole(role)
      break
    case 'copy':
      ElMessage.info(`复制角色: ${role.name}`)
      break
    case 'enable':
    case 'disable':
      permissionStore.toggleRoleStatus(role.id)
      ElMessage.success(`角色已${command === 'enable' ? '启用' : '禁用'}`)
      break
    case 'delete':
      ElMessageBox.confirm(
        `确定要删除角色 "${role.name}" 吗？`,
        '删除确认',
        {
          confirmButtonText: '确定删除',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        ElMessage.success('删除成功')
      }).catch(() => {
        ElMessage.info('已取消删除')
      })
      break
  }
}

function handleAddRole() {
  isEditRole.value = false
  roleForm.name = ''
  roleForm.code = ''
  roleForm.description = ''
  roleForm.status = 'active'
  roleForm.permissions = []
  roleDialogVisible.value = true
}

function handleEditRole(role: Role) {
  isEditRole.value = true
  roleForm.name = role.name
  roleForm.code = role.code
  roleForm.description = role.description
  roleForm.status = role.status
  roleForm.permissions = [...role.permissions]
  roleDialogVisible.value = true
}

async function submitRoleForm() {
  if (!roleFormRef.value) return
  await roleFormRef.value.validate((valid) => {
    if (valid) {
      if (isEditRole.value) {
        const role = permissionStore.getRoleById(selectedRole.value!.id)
        if (role) {
          role.name = roleForm.name
          role.description = roleForm.description
          role.status = roleForm.status
        }
        ElMessage.success('角色更新成功')
      } else {
        permissionStore.addRole({
          name: roleForm.name,
          code: roleForm.code,
          description: roleForm.description,
          status: roleForm.status,
          permissions: [],
          createTime: new Date().toISOString().split('T')[0]
        })
        ElMessage.success('角色创建成功')
      }
      roleDialogVisible.value = false
    }
  })
}

function handlePermissionCheck() {
  if (!permissionTreeRef.value) return
  const checkedNodes = permissionTreeRef.value.getCheckedNodes(false, true)
  checkedPermissions.value = checkedNodes.map((node: any) => node.id)
}

function expandAll() {
  permissionTreeRef.value?.store._getAllNodes().forEach((node: any) => {
    node.expanded = true
  })
}

function collapseAll() {
  permissionTreeRef.value?.store._getAllNodes().forEach((node: any) => {
    if (node.level !== 0) {
      node.expanded = false
    }
  })
}

function selectAllPermissions() {
  const allIds: number[] = []
  function collect(items: MenuItem[]) {
    items.forEach(item => {
      allIds.push(item.id)
      if (item.children) {
        collect(item.children)
      }
    })
  }
  collect(permissionTree.value)
  checkedPermissions.value = allIds
  permissionTreeRef.value?.setCheckedKeys(allIds)
}

function clearAllPermissions() {
  checkedPermissions.value = []
  permissionTreeRef.value?.setCheckedKeys([])
}

function removePermission(id: number) {
  const index = checkedPermissions.value.indexOf(id)
  if (index > -1) {
    checkedPermissions.value.splice(index, 1)
    permissionTreeRef.value?.setCheckedKeys(checkedPermissions.value)
  }
}

function savePermissions() {
  if (!selectedRole.value) return
  permissionStore.updateRolePermissions(selectedRole.value.id, checkedPermissions.value)
  selectedRole.value.permissions = [...checkedPermissions.value]
  ElMessage.success('权限保存成功')
}

function handleAddUser() {
  isEditUser.value = false
  userForm.username = ''
  userForm.name = ''
  userForm.password = ''
  userForm.roleId = null
  userForm.status = 'active'
  userDialogVisible.value = true
}

function handleEditUser(user: User) {
  isEditUser.value = true
  userForm.username = user.username
  userForm.name = user.name
  userForm.roleId = user.roleId
  userForm.status = user.status
  userDialogVisible.value = true
}

async function submitUserForm() {
  if (!userFormRef.value) return
  await userFormRef.value.validate((valid) => {
    if (valid) {
      if (isEditUser.value) {
        const user = permissionStore.getUserById(users.value.find(u => u.username === userForm.username)?.id || 0)
        if (user) {
          user.name = userForm.name
          user.roleId = userForm.roleId!
          user.status = userForm.status
        }
        ElMessage.success('用户更新成功')
      } else {
        permissionStore.addUser({
          username: userForm.username,
          name: userForm.name,
          roleId: userForm.roleId!,
          status: userForm.status,
          createTime: new Date().toISOString().split('T')[0]
        })
        ElMessage.success('用户创建成功')
      }
      userDialogVisible.value = false
    }
  })
}

function handleResetPassword(user: User) {
  ElMessageBox.confirm(
    `确定要重置用户 "${user.name}" 的密码吗？`,
    '重置密码',
    {
      confirmButtonText: '确定重置',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('密码已重置为默认密码：123456')
  }).catch(() => {
    ElMessage.info('已取消')
  })
}

function handleToggleUserStatus(user: User) {
  permissionStore.toggleUserStatus(user.id)
  ElMessage.success(`用户已${user.status === 'active' ? '禁用' : '启用'}`)
}
</script>

<style lang="scss" scoped>
.permissions-container {
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.permissions-tabs {
  :deep(.el-tabs__header) {
    padding: 0 20px;
    border-bottom: 1px solid #2a4a6a;
    margin: 0;
  }
  
  :deep(.el-tabs__nav-wrap::after) {
    display: none;
  }
  
  :deep(.el-tabs__item) {
    padding: 0 24px;
    height: 50px;
    line-height: 50px;
    font-size: 15px;
  }
}

.role-list {
  max-height: calc(100vh - 320px);
  overflow-y: auto;
  padding-right: 4px;
  
  &::-webkit-scrollbar {
    width: 4px;
  }
  
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #2a4a6a;
    border-radius: 2px;
  }
}

.role-item {
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-10px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.permission-tree-wrapper {
  max-height: 400px;
  overflow-y: auto;
  
  :deep(.el-tree) {
    background: transparent;
    
    .el-tree-node__content {
      height: 40px;
      border-radius: 6px;
      margin: 2px 0;
      
      &:hover {
        background-color: rgba(51, 153, 255, 0.1) !important;
      }
    }
    
    .el-tree-node.is-current > .el-tree-node__content {
      background-color: rgba(51, 153, 255, 0.2) !important;
    }
  }
}

.empty-state {
  animation: fadeIn 0.5s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>
