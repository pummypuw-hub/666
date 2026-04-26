<template>
  <div class="devices-container">
    <div class="page-header mb-6">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold text-white mb-1">设备生命周期管理</h2>
          <p class="text-[#99b8d6] text-sm">Device Lifecycle Management - 设备全流程状态监控与管理</p>
        </div>
        <div class="flex items-center gap-3">
          <el-button type="primary" :icon="Plus" @click="handleAdd">
            新增设备
          </el-button>
          <el-button type="success" :icon="Tools" @click="handleBatchMaintenance">
            批量维护
          </el-button>
        </div>
      </div>
    </div>
    
    <div class="lifecycle-overview mb-6">
      <div class="medical-card p-6">
        <h3 class="text-lg font-medium text-white mb-6 flex items-center gap-2">
          <el-icon class="text-medical-cyan"><Connection /></el-icon>
          设备生命周期流程
        </h3>
        
        <div class="lifecycle-flow relative">
          <div class="flow-line absolute top-6 left-0 right-0 h-1 bg-medical-border"></div>
          
          <div class="flow-steps flex justify-between relative z-10">
            <div
              v-for="(step, index) in lifecycleSteps"
              :key="step.id"
              class="flow-step flex flex-col items-center"
              :class="{ 'active': currentStep >= index, 'completed': currentStep > index }"
            >
              <div
                class="step-icon w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-all duration-300"
                :class="getStepIconClass(index)"
              >
                <el-icon class="text-xl"><component :is="step.icon" /></el-icon>
              </div>
              <div class="step-label text-center">
                <div class="text-white font-medium mb-1">{{ step.name }}</div>
                <div class="text-xs text-[#6688aa]">{{ step.description }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="device-stats mb-6">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          v-for="(stat, index) in deviceStats"
          :key="stat.id"
          class="medical-card p-5 cursor-pointer transition-all duration-300 hover:scale-105"
          :class="{ 'ring-2 ring-medical-cyan': activeStat === stat.id }"
          @click="activeStat = stat.id"
        >
          <div class="flex items-center justify-between mb-3">
            <div
              class="stat-icon-wrapper w-10 h-10 rounded-lg flex items-center justify-center"
              :style="{ background: stat.bgColor }"
            >
              <el-icon class="text-lg" :style="{ color: stat.iconColor }">
                <component :is="stat.icon" />
              </el-icon>
            </div>
            <el-progress
              type="circle"
              :percentage="stat.percentage"
              :width="50"
              :color="stat.color"
            />
          </div>
          <div class="text-2xl font-bold mb-1" :style="{ color: stat.color }">
            {{ stat.count }}
          </div>
          <div class="text-sm text-[#99b8d6]">
            {{ stat.label }}
          </div>
        </div>
      </div>
    </div>
    
    <div class="tabs-card medical-card">
      <el-tabs v-model="activeTab" class="device-tabs">
        <el-tab-pane label="设备台账" name="inventory">
          <div class="p-4">
            <div class="filter-bar flex items-center justify-between mb-4">
              <div class="flex items-center gap-3">
                <el-input
                  v-model="searchKeyword"
                  placeholder="搜索设备名称、型号、位置..."
                  clearable
                  :prefix-icon="Search"
                  style="width: 300px"
                />
                <el-select
                  v-model="filterStatus"
                  placeholder="设备状态"
                  clearable
                  style="width: 140px"
                >
                  <el-option label="在线" value="online" />
                  <el-option label="告警" value="warning" />
                  <el-option label="维护中" value="maintenance" />
                  <el-option label="离线" value="offline" />
                </el-select>
              </div>
              <div class="flex items-center gap-2">
                <el-radio-group v-model="viewMode" size="small">
                  <el-radio-button value="card">卡片视图</el-radio-button>
                  <el-radio-button value="table">列表视图</el-radio-button>
                </el-radio-group>
              </div>
            </div>
            
            <div v-if="viewMode === 'card'" class="device-cards grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              <div
                v-for="device in filteredDevices"
                :key="device.id"
                class="device-card medical-card p-4 cursor-pointer transition-all duration-300 hover:shadow-medical-hover"
                @click="handleViewDevice(device)"
              >
                <div class="flex items-start justify-between mb-3">
                  <div class="flex items-center gap-3">
                    <el-avatar :size="40" class="bg-medical-blue/20">
                      <el-icon class="text-medical-blue"><Cpu /></el-icon>
                    </el-avatar>
                    <div>
                      <div class="text-white font-medium">{{ device.name }}</div>
                      <div class="text-xs text-[#6688aa]">{{ device.type }}</div>
                    </div>
                  </div>
                  <el-tag :type="getStatusType(device.status)" size="small" effect="dark">
                    {{ getStatusLabel(device.status) }}
                  </el-tag>
                </div>
                
                <div class="space-y-2 mb-4">
                  <div class="flex items-center justify-between text-sm">
                    <span class="text-[#99b8d6]">位置</span>
                    <span class="text-white">{{ device.location }}</span>
                  </div>
                  <div class="flex items-center justify-between text-sm">
                    <span class="text-[#99b8d6]">使用率</span>
                    <span class="text-white">{{ device.utilization }}%</span>
                  </div>
                  <div class="flex items-center justify-between text-sm">
                    <span class="text-[#99b8d6]">温度</span>
                    <span :class="device.temperature > 30 ? 'text-medical-red' : 'text-white'">
                      {{ device.temperature }}°C
                    </span>
                  </div>
                </div>
                
                <div class="lifecycle-mini">
                  <div class="flex items-center justify-between">
                    <span class="text-xs text-[#6688aa]">生命周期进度</span>
                    <el-tag type="info" size="mini" effect="plain">
                      {{ getLifecycleStage(device) }}
                    </el-tag>
                  </div>
                  <el-progress
                    :percentage="getLifecyclePercentage(device)"
                    :status="getLifecycleStatus(device)"
                    :stroke-width="6"
                    class="mt-2"
                  />
                </div>
              </div>
            </div>
            
            <el-table v-else :data="filteredDevices" style="width: 100%" stripe>
              <el-table-column prop="id" label="ID" width="80" align="center" />
              <el-table-column prop="name" label="设备名称" min-width="200">
                <template #default="{ row }">
                  <div class="flex items-center gap-3">
                    <el-avatar :size="36" class="bg-medical-blue/20">
                      <el-icon class="text-medical-blue"><Cpu /></el-icon>
                    </el-avatar>
                    <div>
                      <div class="text-white font-medium">{{ row.name }}</div>
                      <div class="text-xs text-[#6688aa]">{{ row.type }}</div>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="location" label="位置" width="150">
                <template #default="{ row }">
                  <span class="text-[#99b8d6]">{{ row.location }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getStatusType(row.status)" size="small" effect="dark">
                    {{ getStatusLabel(row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="utilization" label="使用率" width="120">
                <template #default="{ row }">
                  <el-progress
                    :percentage="row.utilization"
                    :status="getProgressStatus(row.utilization)"
                    :stroke-width="8"
                    :show-text="false"
                  />
                  <span class="text-xs text-[#99b8d6] block text-center mt-1">{{ row.utilization }}%</span>
                </template>
              </el-table-column>
              <el-table-column prop="temperature" label="温度" width="100">
                <template #default="{ row }">
                  <span :class="row.temperature > 30 ? 'text-medical-red' : 'text-[#99b8d6]'">
                    {{ row.temperature }}°C
                  </span>
                </template>
              </el-table-column>
              <el-table-column label="生命周期阶段" width="120">
                <template #default="{ row }">
                  <el-tag type="info" size="small" effect="plain">
                    {{ getLifecycleStage(row) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="180" fixed="right" align="center">
                <template #default="{ row }">
                  <el-button type="primary" link size="small" @click="handleViewDevice(row)">
                    详情
                  </el-button>
                  <el-button type="warning" link size="small" @click="handleEditDevice(row)">
                    编辑
                  </el-button>
                  <el-button type="success" link size="small" @click="handleMaintain(row)">
                    维护
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="维护记录" name="maintenance">
          <div class="p-4">
            <el-table :data="maintenanceRecords" style="width: 100%" stripe>
              <el-table-column prop="id" label="维护ID" width="100" align="center" />
              <el-table-column prop="deviceName" label="设备名称" min-width="180" />
              <el-table-column prop="type" label="维护类型" width="120">
                <template #default="{ row }">
                  <el-tag :type="row.type === 'preventive' ? 'primary' : 'warning'" size="small" effect="plain">
                    {{ row.type === 'preventive' ? '预防性' : '故障维修' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getMaintenanceStatusType(row.status)" size="small" effect="dark">
                    {{ getMaintenanceStatusLabel(row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="startDate" label="开始时间" width="160" />
              <el-table-column prop="endDate" label="完成时间" width="160">
                <template #default="{ row }">
                  {{ row.endDate || '-' }}
                </template>
              </el-table-column>
              <el-table-column prop="technician" label="维护人员" width="100" />
              <el-table-column prop="progress" label="进度" width="150">
                <template #default="{ row }">
                  <el-progress
                    :percentage="row.progress"
                    :status="row.status === 'completed' ? 'success' : ''"
                    :stroke-width="8"
                  />
                </template>
              </el-table-column>
              <el-table-column label="操作" width="120" align="center">
                <template #default="{ row }">
                  <el-button type="primary" link size="small" @click="handleViewMaintenance(row)">
                    详情
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="报废管理" name="scrap">
          <div class="p-4">
            <el-table :data="scrapRecords" style="width: 100%" stripe>
              <el-table-column prop="id" label="报废ID" width="100" align="center" />
              <el-table-column prop="deviceName" label="设备名称" min-width="180" />
              <el-table-column prop="reason" label="报废原因" min-width="200" />
              <el-table-column prop="status" label="审批状态" width="120">
                <template #default="{ row }">
                  <el-tag :type="getScrapStatusType(row.status)" size="small" effect="dark">
                    {{ getScrapStatusLabel(row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="applyDate" label="申请日期" width="120" />
              <el-table-column prop="approver" label="审批人" width="100">
                <template #default="{ row }">
                  {{ row.approver || '-' }}
                </template>
              </el-table-column>
              <el-table-column label="操作" width="150" align="center">
                <template #default="{ row }">
                  <el-button type="primary" link size="small">详情</el-button>
                  <el-button
                    v-if="row.status === 'pending'"
                    type="success"
                    link
                    size="small"
                  >
                    审批
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
    
    <el-dialog
      v-model="deviceFormVisible"
      :title="isEditDevice ? '编辑设备' : '新增设备'"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="deviceFormRef"
        :model="deviceForm"
        :rules="deviceFormRules"
        label-width="100px"
      >
        <el-form-item label="设备名称" prop="name">
          <el-input v-model="deviceForm.name" placeholder="请输入设备名称" />
        </el-form-item>
        <el-form-item label="设备类型" prop="type">
          <el-select v-model="deviceForm.type" placeholder="请选择设备类型" style="width: 100%">
            <el-option label="心电图机" value="心电图机" />
            <el-option label="监护仪" value="监护仪" />
            <el-option label="呼吸机" value="呼吸机" />
            <el-option label="除颤器" value="除颤器" />
            <el-option label="输液泵" value="输液泵" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="放置位置" prop="location">
          <el-input v-model="deviceForm.location" placeholder="请输入放置位置" />
        </el-form-item>
        <el-form-item label="设备状态" prop="status">
          <el-radio-group v-model="deviceForm.status">
            <el-radio value="online">在线</el-radio>
            <el-radio value="offline">离线</el-radio>
            <el-radio value="maintenance">维护中</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="deviceFormVisible = false">取消</el-button>
        <el-button type="primary" @click="submitDeviceForm">确定</el-button>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="deviceDetailVisible"
      title="设备详情"
      width="900px"
      :close-on-click-modal="false"
    >
      <div v-if="selectedDevice" class="device-detail">
        <div class="detail-header flex items-center gap-6 mb-6 pb-6 border-b border-medical-border">
          <el-avatar :size="80" class="bg-medical-blue/20">
            <el-icon class="text-medical-blue text-4xl"><Cpu /></el-icon>
          </el-avatar>
          <div class="flex-1">
            <h3 class="text-2xl font-bold text-white mb-2">{{ selectedDevice.name }}</h3>
            <div class="flex items-center gap-4">
              <el-tag :type="getStatusType(selectedDevice.status)" size="large" effect="dark">
                {{ getStatusLabel(selectedDevice.status) }}
              </el-tag>
              <span class="text-[#99b8d6]">{{ selectedDevice.type }}</span>
              <span class="text-[#99b8d6]">|</span>
              <span class="text-[#99b8d6]">{{ selectedDevice.location }}</span>
            </div>
          </div>
        </div>
        
        <div class="detail-lifecycle mb-6">
          <h4 class="text-white font-medium mb-4">生命周期进度</h4>
          <el-steps :active="getLifecycleStepIndex(selectedDevice)" align-center finish-status="success">
            <el-step
              v-for="step in lifecycleSteps"
              :key="step.id"
              :title="step.name"
              :description="step.description"
              :icon="step.icon"
            />
          </el-steps>
        </div>
        
        <div class="detail-info">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="设备ID">{{ selectedDevice.id }}</el-descriptions-item>
            <el-descriptions-item label="设备名称">{{ selectedDevice.name }}</el-descriptions-item>
            <el-descriptions-item label="设备类型">{{ selectedDevice.type }}</el-descriptions-item>
            <el-descriptions-item label="放置位置">{{ selectedDevice.location }}</el-descriptions-item>
            <el-descriptions-item label="当前状态">
              <el-tag :type="getStatusType(selectedDevice.status)" effect="dark">
                {{ getStatusLabel(selectedDevice.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="最后更新">{{ selectedDevice.lastUpdate }}</el-descriptions-item>
            <el-descriptions-item label="使用率">{{ selectedDevice.utilization }}%</el-descriptions-item>
            <el-descriptions-item label="运行温度">{{ selectedDevice.temperature }}°C</el-descriptions-item>
            <el-descriptions-item label="运行时间">{{ selectedDevice.uptime }}%</el-descriptions-item>
            <el-descriptions-item label="电池电量">
              <template v-if="selectedDevice.battery !== undefined">
                <el-progress :percentage="selectedDevice.battery" :stroke-width="10" style="width: 150px" />
              </template>
              <span v-else class="text-[#6688aa]">不适用</span>
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
      <template #footer>
        <el-button @click="deviceDetailVisible = false">关闭</el-button>
        <el-button type="warning" @click="handleMaintain(selectedDevice)">发起维护</el-button>
        <el-button type="primary" @click="handleEditDevice(selectedDevice)">编辑设备</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { useDeviceStore } from '@/stores/device'
import type { Device } from '@/stores/device'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

const deviceStore = useDeviceStore()

const activeTab = ref('inventory')
const activeStat = ref<number | null>(null)
const viewMode = ref('card')
const searchKeyword = ref('')
const filterStatus = ref('')
const deviceDetailVisible = ref(false)
const deviceFormVisible = ref(false)
const isEditDevice = ref(false)
const selectedDevice = ref<Device | null>(null)
const deviceFormRef = ref<FormInstance>()

const deviceForm = reactive({
  name: '',
  type: '',
  location: '',
  status: 'online' as Device['status']
})

const deviceFormRules: FormRules = {
  name: [
    { required: true, message: '请输入设备名称', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择设备类型', trigger: 'change' }
  ],
  location: [
    { required: true, message: '请输入放置位置', trigger: 'blur' }
  ]
}

const lifecycleSteps = [
  { id: 1, name: '采购入库', description: '新设备入库', icon: 'Box' },
  { id: 2, name: '验收调试', description: '设备安装调试', icon: 'Tools' },
  { id: 3, name: '正常使用', description: '设备运行中', icon: 'CircleCheck' },
  { id: 4, name: '维护保养', description: '定期维护', icon: 'Setting' },
  { id: 5, name: '报废处理', description: '设备报废', icon: 'Delete' }
]

const currentStep = ref(3)

const deviceStats = computed(() => [
  {
    id: 1,
    icon: 'Cpu',
    label: '在线设备',
    count: deviceStore.onlineCount,
    percentage: Math.round((deviceStore.onlineCount / deviceStore.totalCount) * 100),
    color: '#00cc99',
    bgColor: 'rgba(0, 204, 153, 0.2)',
    iconColor: '#00cc99'
  },
  {
    id: 2,
    icon: 'Warning',
    label: '告警设备',
    count: deviceStore.warningCount,
    percentage: Math.round((deviceStore.warningCount / deviceStore.totalCount) * 100),
    color: '#ffcc00',
    bgColor: 'rgba(255, 204, 0, 0.2)',
    iconColor: '#ffcc00'
  },
  {
    id: 3,
    icon: 'Tools',
    label: '维护中',
    count: deviceStore.maintenanceCount,
    percentage: Math.round((deviceStore.maintenanceCount / deviceStore.totalCount) * 100),
    color: '#9966ff',
    bgColor: 'rgba(153, 102, 255, 0.2)',
    iconColor: '#9966ff'
  },
  {
    id: 4,
    icon: 'Close',
    label: '离线设备',
    count: deviceStore.offlineCount,
    percentage: Math.round((deviceStore.offlineCount / deviceStore.totalCount) * 100),
    color: '#ff4444',
    bgColor: 'rgba(255, 68, 68, 0.2)',
    iconColor: '#ff4444'
  }
])

interface MaintenanceRecord {
  id: string
  deviceName: string
  type: 'preventive' | 'corrective'
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  startDate: string
  endDate?: string
  technician: string
  progress: number
  description: string
}

const maintenanceRecords = ref<MaintenanceRecord[]>([
  { id: 'MT-2026-001', deviceName: '除颤器 D-300', type: 'corrective', status: 'in_progress', startDate: '2026-04-26 09:00', technician: '刘工程师', progress: 65, description: '设备故障检测与维修' },
  { id: 'MT-2026-002', deviceName: '心电图机 ECG-101', type: 'preventive', status: 'pending', startDate: '2026-04-28 14:00', technician: '王工程师', progress: 0, description: '季度预防性维护' },
  { id: 'MT-2026-003', deviceName: '监护仪 PM-500A', type: 'preventive', status: 'completed', startDate: '2026-04-20 10:00', endDate: '2026-04-20 16:30', technician: '张工程师', progress: 100, description: '月度校准维护' },
  { id: 'MT-2026-004', deviceName: '呼吸机 V-800', type: 'corrective', status: 'completed', startDate: '2026-04-25 08:00', endDate: '2026-04-25 12:00', technician: '刘工程师', progress: 100, description: '温度传感器更换' }
])

interface ScrapRecord {
  id: string
  deviceName: string
  reason: string
  status: 'pending' | 'approved' | 'rejected'
  applyDate: string
  approver?: string
}

const scrapRecords = ref<ScrapRecord[]>([
  { id: 'SC-2026-001', deviceName: '旧监护仪 PM-300', reason: '设备老化，无法满足临床需求', status: 'pending', applyDate: '2026-04-25' },
  { id: 'SC-2026-002', deviceName: '心电图机 ECG-050', reason: '多次维修后仍不稳定', status: 'approved', applyDate: '2026-04-20', approver: '李主任' }
])

const filteredDevices = computed(() => {
  let result = deviceStore.devices
  
  if (activeStat.value !== null) {
    const stat = deviceStats.value.find(s => s.id === activeStat.value)
    if (stat) {
      if (stat.label === '在线设备') result = result.filter(d => d.status === 'online')
      if (stat.label === '告警设备') result = result.filter(d => d.status === 'warning')
      if (stat.label === '维护中') result = result.filter(d => d.status === 'maintenance')
      if (stat.label === '离线设备') result = result.filter(d => d.status === 'offline')
    }
  }
  
  if (filterStatus.value) {
    result = result.filter(d => d.status === filterStatus.value)
  }
  
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(d => 
      d.name.toLowerCase().includes(keyword) ||
      d.type.toLowerCase().includes(keyword) ||
      d.location.toLowerCase().includes(keyword)
    )
  }
  
  return result
})

function getStepIconClass(index: number) {
  if (currentStep.value > index) return 'bg-medical-green text-white'
  if (currentStep.value === index) return 'bg-medical-blue text-white shadow-medical-glow'
  return 'bg-medical-border text-[#6688aa]'
}

function getStatusType(status: string) {
  const map: Record<string, string> = {
    online: 'success',
    warning: 'warning',
    maintenance: 'info',
    offline: 'danger'
  }
  return map[status] || 'info'
}

function getStatusLabel(status: string) {
  const map: Record<string, string> = {
    online: '在线',
    warning: '告警',
    maintenance: '维护中',
    offline: '离线'
  }
  return map[status] || '未知'
}

function getProgressStatus(value: number) {
  if (value >= 90) return 'exception'
  if (value >= 70) return 'warning'
  return ''
}

function getLifecycleStage(device: Device) {
  if (device.status === 'maintenance') return '维护中'
  if (device.status === 'offline') return '待处理'
  return '正常使用'
}

function getLifecyclePercentage(device: Device) {
  if (device.status === 'maintenance') return 80
  if (device.status === 'warning') return 60
  return 45
}

function getLifecycleStatus(device: Device) {
  if (device.status === 'maintenance') return 'warning'
  return ''
}

function getLifecycleStepIndex(device: Device) {
  if (device.status === 'maintenance') return 3
  if (device.status === 'offline') return 4
  return 2
}

function getMaintenanceStatusType(status: string) {
  const map: Record<string, string> = {
    pending: 'warning',
    in_progress: 'primary',
    completed: 'success',
    cancelled: 'info'
  }
  return map[status] || 'info'
}

function getMaintenanceStatusLabel(status: string) {
  const map: Record<string, string> = {
    pending: '待开始',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || '未知'
}

function getScrapStatusType(status: string) {
  const map: Record<string, string> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return map[status] || 'info'
}

function getScrapStatusLabel(status: string) {
  const map: Record<string, string> = {
    pending: '待审批',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return map[status] || '未知'
}

function handleAdd() {
  isEditDevice.value = false
  deviceForm.name = ''
  deviceForm.type = ''
  deviceForm.location = ''
  deviceForm.status = 'online'
  deviceFormVisible.value = true
}

function handleBatchMaintenance() {
  ElMessage.info('批量维护')
}

function handleViewDevice(device: Device) {
  selectedDevice.value = device
  deviceDetailVisible.value = true
}

function handleEditDevice(device?: Device) {
  if (device) {
    isEditDevice.value = true
    selectedDevice.value = device
    deviceForm.name = device.name
    deviceForm.type = device.type
    deviceForm.location = device.location
    deviceForm.status = device.status
    deviceDetailVisible.value = false
    deviceFormVisible.value = true
  } else {
    handleAdd()
  }
}

function handleMaintain(device?: Device) {
  if (device) {
    ElMessage.info(`发起维护: ${device.name}`)
  }
}

function handleViewMaintenance(record: MaintenanceRecord) {
  ElMessage.info(`查看维护记录: ${record.id}`)
}

async function submitDeviceForm() {
  if (!deviceFormRef.value) return
  
  await deviceFormRef.value.validate((valid) => {
    if (valid) {
      if (isEditDevice.value && selectedDevice.value) {
        selectedDevice.value.name = deviceForm.name
        selectedDevice.value.type = deviceForm.type
        selectedDevice.value.location = deviceForm.location
        selectedDevice.value.status = deviceForm.status
        ElMessage.success('设备信息更新成功')
      } else {
        ElMessage.success('设备新增成功')
      }
      deviceFormVisible.value = false
    }
  })
}
</script>

<style lang="scss" scoped>
.devices-container {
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

.lifecycle-flow {
  padding: 0 40px;
}

.flow-steps {
  .flow-step {
    width: 20%;
    
    .step-icon {
      &.active {
        animation: pulse 2s infinite;
      }
      
      &.completed {
        background: linear-gradient(135deg, #00cc99, #009973);
      }
    }
  }
}

@keyframes pulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(51, 153, 255, 0.4);
  }
  50% {
    box-shadow: 0 0 0 10px rgba(51, 153, 255, 0);
  }
}

.device-tabs {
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

.lifecycle-mini {
  border-top: 1px solid #2a4a6a;
  padding-top: 12px;
}

.device-detail {
  :deep(.el-descriptions) {
    --el-descriptions-item-label-bg-color: #1a2f4d;
    --el-descriptions-item-content-bg-color: #132238;
    --el-descriptions-border-color: #2a4a6a;
    --el-descriptions-item-label-color: #99b8d6;
    --el-descriptions-text-color: #e6e6e6;
  }
  
  :deep(.el-step__title.is-process) {
    color: #3399ff;
    font-weight: 600;
  }
  
  :deep(.el-step__title.is-finish) {
    color: #00cc99;
  }
  
  :deep(.el-step__icon.is-process) {
    background-color: #0066cc;
    border-color: #0066cc;
  }
  
  :deep(.el-step__icon.is-finish) {
    background-color: #00cc99;
    border-color: #00cc99;
  }
}
</style>
