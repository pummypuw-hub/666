<template>
  <div class="dashboard-container">
    <div class="stats-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="stat-card medical-card p-5" v-for="stat in stats" :key="stat.id">
        <div class="flex items-center justify-between mb-3">
          <div class="stat-icon w-12 h-12 rounded-lg flex items-center justify-center" :style="{ background: stat.bgColor }">
            <el-icon class="text-2xl" :style="{ color: stat.iconColor }"><component :is="stat.icon" /></el-icon>
          </div>
          <el-tag :type="stat.trend > 0 ? 'success' : 'danger'" size="small" effect="dark">
            <el-icon v-if="stat.trend > 0"><CaretTop /></el-icon>
            <el-icon v-else><CaretBottom /></el-icon>
            {{ Math.abs(stat.trend) }}%
          </el-tag>
        </div>
        <div class="stat-value text-3xl font-bold mb-1" :style="{ color: stat.valueColor }">
          {{ stat.value }}
        </div>
        <div class="stat-label text-sm text-[#99b8d6]">
          {{ stat.label }}
        </div>
      </div>
    </div>
    
    <div class="charts-grid grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
      <div class="medical-card">
        <div class="medical-card-header">
          <div class="medical-card-title">
            <el-icon class="text-medical-cyan"><LineChart /></el-icon>
            设备实时监控
          </div>
          <div class="flex items-center gap-2">
            <div class="medical-status-dot bg-medical-green"></div>
            <span class="text-sm text-[#99b8d6]">实时更新中</span>
          </div>
        </div>
        <div class="p-4">
          <div ref="lineChartRef" class="chart-container h-80"></div>
        </div>
      </div>
      
      <div class="medical-card">
        <div class="medical-card-header">
          <div class="medical-card-title">
            <el-icon class="text-medical-cyan"><DataAnalysis /></el-icon>
            设备使用热力图
          </div>
          <el-select v-model="heatmapType" size="small" placeholder="选择周期">
            <el-option label="本周" value="week" />
            <el-option label="本月" value="month" />
          </el-select>
        </div>
        <div class="p-4">
          <div ref="heatmapChartRef" class="chart-container h-80"></div>
        </div>
      </div>
    </div>
    
    <div class="bottom-section grid grid-cols-1 xl:grid-cols-3 gap-6">
      <div class="medical-card xl:col-span-2">
        <div class="medical-card-header">
          <div class="medical-card-title">
            <el-icon class="text-medical-cyan"><Monitor /></el-icon>
            设备状态列表
          </div>
          <div class="flex items-center gap-2">
            <el-select v-model="deviceFilter" size="small" placeholder="筛选状态" clearable>
              <el-option label="全部" value="" />
              <el-option label="在线" value="online" />
              <el-option label="告警" value="warning" />
              <el-option label="维护中" value="maintenance" />
              <el-option label="离线" value="offline" />
            </el-select>
          </div>
        </div>
        <div class="p-4">
          <el-table :data="filteredDevices" style="width: 100%" v-loading="loading">
            <el-table-column prop="name" label="设备名称" min-width="200">
              <template #default="{ row }">
                <div class="flex items-center gap-2">
                  <el-avatar :size="32" class="bg-medical-blue/20">
                    <el-icon class="text-medical-blue"><Cpu /></el-icon>
                  </el-avatar>
                  <div>
                    <div class="text-white font-medium">{{ row.name }}</div>
                    <div class="text-xs text-[#6688aa]">{{ row.type }}</div>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="location" label="位置" min-width="120">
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
                <el-progress :percentage="row.utilization" :status="getProgressStatus(row.utilization)" :stroke-width="8" :show-text="false" />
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
            <el-table-column label="操作" width="80" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link size="small" @click="viewDeviceDetail(row)">
                  详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      
      <div class="medical-card">
        <div class="medical-card-header">
          <div class="medical-card-title">
            <el-icon class="text-medical-red"><Bell /></el-icon>
            告警信息
            <el-badge :value="alerts.length" class="ml-2" />
          </div>
          <el-button type="primary" link size="small">查看全部</el-button>
        </div>
        <div class="p-4">
          <div class="alerts-list space-y-3 max-h-96 overflow-auto">
            <div
              v-for="alert in alerts"
              :key="alert.id"
              class="alert-item p-3 rounded-lg border transition-all duration-300 cursor-pointer hover:shadow-medical"
              :class="getAlertClass(alert.level)"
            >
              <div class="flex items-start gap-3">
                <el-icon class="text-xl mt-0.5" :class="getAlertIconClass(alert.level)">
                  <component :is="getAlertIcon(alert.level)" />
                </el-icon>
                <div class="flex-1">
                  <div class="flex items-center justify-between mb-1">
                    <span class="font-medium text-white">{{ alert.title }}</span>
                    <span class="text-xs text-[#6688aa]">{{ alert.time }}</span>
                  </div>
                  <p class="text-sm text-[#99b8d6]">{{ alert.message }}</p>
                  <div class="flex items-center gap-2 mt-2">
                    <el-tag size="mini" :type="getAlertTagType(alert.level)">
                      {{ getAlertLevelLabel(alert.level) }}
                    </el-tag>
                    <span class="text-xs text-[#6688aa]">{{ alert.device }}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div v-if="alerts.length === 0" class="text-center py-8 text-[#6688aa]">
              <el-icon class="text-4xl mb-2"><CircleCheck /></el-icon>
              <p>暂无告警信息</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import * as echarts from 'echarts'
import { useDeviceStore } from '@/stores/device'
import type { Device } from '@/stores/device'
import { ElMessage } from 'element-plus'

const deviceStore = useDeviceStore()

const lineChartRef = ref<HTMLElement>()
const heatmapChartRef = ref<HTMLElement>()
let lineChart: echarts.ECharts | null = null
let heatmapChart: echarts.ECharts | null = null

const loading = ref(false)
const deviceFilter = ref('')
const heatmapType = ref('week')

interface Stat {
  id: number
  icon: string
  label: string
  value: string | number
  trend: number
  bgColor: string
  iconColor: string
  valueColor: string
}

const stats = computed<Stat[]>(() => [
  {
    id: 1,
    icon: 'Cpu',
    label: '在线设备',
    value: `${deviceStore.onlineCount}/${deviceStore.totalCount}`,
    trend: 5.2,
    bgColor: 'rgba(0, 204, 153, 0.2)',
    iconColor: '#00cc99',
    valueColor: '#00cc99'
  },
  {
    id: 2,
    icon: 'Warning',
    label: '告警设备',
    value: deviceStore.warningCount,
    trend: -2.1,
    bgColor: 'rgba(255, 204, 0, 0.2)',
    iconColor: '#ffcc00',
    valueColor: '#ffcc00'
  },
  {
    id: 3,
    icon: 'Tools',
    label: '维护中',
    value: deviceStore.maintenanceCount,
    trend: 0,
    bgColor: 'rgba(153, 102, 255, 0.2)',
    iconColor: '#9966ff',
    valueColor: '#9966ff'
  },
  {
    id: 4,
    icon: 'TrendCharts',
    label: '平均使用率',
    value: `${deviceStore.avgUtilization}%`,
    trend: 8.7,
    bgColor: 'rgba(51, 153, 255, 0.2)',
    iconColor: '#3399ff',
    valueColor: '#3399ff'
  }
])

const filteredDevices = computed(() => {
  if (!deviceFilter.value) {
    return deviceStore.devices
  }
  return deviceStore.devices.filter(d => d.status === deviceFilter.value)
})

interface Alert {
  id: number
  level: 'critical' | 'warning' | 'info'
  title: string
  message: string
  time: string
  device: string
}

const alerts = ref<Alert[]>([
  {
    id: 1,
    level: 'critical',
    title: '温度过高警报',
    message: '呼吸机 V-800 温度达到 32.5°C，超过安全阈值',
    time: '2分钟前',
    device: '呼吸机 V-800'
  },
  {
    id: 2,
    level: 'warning',
    title: '电池电量低',
    message: '输液泵 INF-100 电池剩余 85%，建议充电',
    time: '15分钟前',
    device: '输液泵 INF-100'
  },
  {
    id: 3,
    level: 'info',
    title: '设备离线',
    message: '监护仪 PM-500B 已离线，请检查连接状态',
    time: '4小时前',
    device: '监护仪 PM-500B'
  }
])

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

function getAlertClass(level: string) {
  const map: Record<string, string> = {
    critical: 'border-medical-red/30 bg-medical-red/5',
    warning: 'border-medical-yellow/30 bg-medical-yellow/5',
    info: 'border-medical-blue/30 bg-medical-blue/5'
  }
  return map[level] || ''
}

function getAlertIconClass(level: string) {
  const map: Record<string, string> = {
    critical: 'text-medical-red',
    warning: 'text-medical-yellow',
    info: 'text-medical-blue'
  }
  return map[level] || ''
}

function getAlertIcon(level: string) {
  const map: Record<string, string> = {
    critical: 'CircleClose',
    warning: 'Warning',
    info: 'InfoFilled'
  }
  return map[level] || 'InfoFilled'
}

function getAlertTagType(level: string) {
  const map: Record<string, string> = {
    critical: 'danger',
    warning: 'warning',
    info: 'primary'
  }
  return map[level] || 'info'
}

function getAlertLevelLabel(level: string) {
  const map: Record<string, string> = {
    critical: '紧急',
    warning: '警告',
    info: '信息'
  }
  return map[level] || '信息'
}

function viewDeviceDetail(device: Device) {
  ElMessage.info(`查看设备: ${device.name}`)
}

function initLineChart() {
  if (!lineChartRef.value) return
  
  lineChart = echarts.init(lineChartRef.value)
  
  const timestamps: string[] = []
  const now = new Date()
  for (let i = 59; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 1000)
    timestamps.push(time.toLocaleTimeString('zh-CN'))
  }
  
  const data1 = Array.from({ length: 60 }, () => Math.floor(Math.random() * 40) + 60)
  const data2 = Array.from({ length: 60 }, () => Math.floor(Math.random() * 30) + 40)
  
  const option: echarts.EChartsOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#132238',
      borderColor: '#2a4a6a',
      textStyle: {
        color: '#e6e6e6'
      },
      axisPointer: {
        type: 'cross',
        label: {
          backgroundColor: '#0066cc'
        }
      }
    },
    legend: {
      data: ['使用率', '温度'],
      textStyle: {
        color: '#99b8d6'
      },
      top: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: timestamps,
      axisLine: {
        lineStyle: {
          color: '#2a4a6a'
        }
      },
      axisLabel: {
        color: '#99b8d6',
        interval: 10
      }
    },
    yAxis: [
      {
        type: 'value',
        name: '使用率 (%)',
        max: 100,
        axisLine: {
          lineStyle: {
            color: '#2a4a6a'
          }
        },
        axisLabel: {
          color: '#99b8d6'
        },
        splitLine: {
          lineStyle: {
            color: '#2a4a6a',
            type: 'dashed'
          }
        }
      },
      {
        type: 'value',
        name: '温度 (°C)',
        max: 50,
        axisLine: {
          lineStyle: {
            color: '#2a4a6a'
          }
        },
        axisLabel: {
          color: '#99b8d6'
        },
        splitLine: {
          show: false
        }
      }
    ],
    series: [
      {
        name: '使用率',
        type: 'line',
        smooth: true,
        symbol: 'none',
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(51, 153, 255, 0.3)' },
            { offset: 1, color: 'rgba(51, 153, 255, 0.01)' }
          ])
        },
        lineStyle: {
          color: '#3399ff',
          width: 2
        },
        data: data1
      },
      {
        name: '温度',
        type: 'line',
        smooth: true,
        symbol: 'none',
        yAxisIndex: 1,
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(255, 102, 102, 0.3)' },
            { offset: 1, color: 'rgba(255, 102, 102, 0.01)' }
          ])
        },
        lineStyle: {
          color: '#ff6666',
          width: 2
        },
        data: data2
      }
    ]
  }
  
  lineChart.setOption(option)
}

function initHeatmapChart() {
  if (!heatmapChartRef.value) return
  
  heatmapChart = echarts.init(heatmapChartRef.value)
  
  const hours = ['00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23']
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  
  const data: [number, number, number][] = []
  for (let i = 0; i < days.length; i++) {
    for (let j = 0; j < hours.length; j++) {
      data.push([j, i, Math.floor(Math.random() * 100)])
    }
  }
  
  const option: echarts.EChartsOption = {
    backgroundColor: 'transparent',
    tooltip: {
      position: 'top',
      backgroundColor: '#132238',
      borderColor: '#2a4a6a',
      textStyle: {
        color: '#e6e6e6'
      },
      formatter: (params: any) => {
        return `${days[params.data[1]]} ${hours[params.data[0]]}时<br/>使用率: ${params.data[2]}%`
      }
    },
    grid: {
      left: '5%',
      right: '15%',
      top: '10%',
      bottom: '15%'
    },
    xAxis: {
      type: 'category',
      data: hours,
      splitArea: {
        show: true
      },
      axisLine: {
        lineStyle: {
          color: '#2a4a6a'
        }
      },
      axisLabel: {
        color: '#99b8d6'
      }
    },
    yAxis: {
      type: 'category',
      data: days,
      splitArea: {
        show: true
      },
      axisLine: {
        lineStyle: {
          color: '#2a4a6a'
        }
      },
      axisLabel: {
        color: '#99b8d6'
      }
    },
    visualMap: {
      min: 0,
      max: 100,
      calculable: true,
      orient: 'vertical',
      right: '0%',
      top: 'center',
      inRange: {
        color: ['#1a2f4d', '#0066cc', '#3399ff', '#00cc99']
      },
      textStyle: {
        color: '#99b8d6'
      }
    },
    series: [
      {
        name: '设备使用率',
        type: 'heatmap',
        data: data,
        label: {
          show: false
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(51, 153, 255, 0.5)'
          }
        }
      }
    ]
  }
  
  heatmapChart.setOption(option)
}

let updateInterval: number | null = null

function updateCharts() {
  if (!lineChart) return
  
  const option = lineChart.getOption()
  const series1 = option.series as any[]
  const data1 = series1[0].data as number[]
  const data2 = series1[1].data as number[]
  const xAxisData = option.xAxis[0].data as string[]
  
  xAxisData.shift()
  xAxisData.push(new Date().toLocaleTimeString('zh-CN'))
  
  data1.shift()
  data1.push(Math.floor(Math.random() * 40) + 60)
  
  data2.shift()
  data2.push(Math.floor(Math.random() * 30) + 40)
  
  lineChart.setOption({
    xAxis: { data: xAxisData },
    series: [
      { data: data1 },
      { data: data2 }
    ]
  })
}

function handleResize() {
  lineChart?.resize()
  heatmapChart?.resize()
}

onMounted(() => {
  nextTick(() => {
    initLineChart()
    initHeatmapChart()
  })
  
  updateInterval = window.setInterval(updateCharts, 2000)
  
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (updateInterval) {
    clearInterval(updateInterval)
  }
  lineChart?.dispose()
  heatmapChart?.dispose()
  window.removeEventListener('resize', handleResize)
})

watch(heatmapType, () => {
  initHeatmapChart()
})
</script>

<style lang="scss" scoped>
.dashboard-container {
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

.stat-card {
  animation: fadeIn 0.5s ease-out;
  
  &:nth-child(1) { animation-delay: 0.1s; }
  &:nth-child(2) { animation-delay: 0.2s; }
  &:nth-child(3) { animation-delay: 0.3s; }
  &:nth-child(4) { animation-delay: 0.4s; }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.chart-container {
  width: 100%;
}

.alerts-list {
  ::-webkit-scrollbar {
    width: 4px;
  }
  
  ::-webkit-scrollbar-track {
    background: transparent;
  }
  
  ::-webkit-scrollbar-thumb {
    background: #2a4a6a;
    border-radius: 2px;
  }
}

.alert-item {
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
</style>
