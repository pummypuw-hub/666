import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface Device {
  id: number
  name: string
  type: string
  status: 'online' | 'offline' | 'warning' | 'maintenance'
  location: string
  lastUpdate: string
  uptime: number
  temperature: number
  utilization: number
  battery?: number
}

export interface DeviceMetric {
  timestamp: string
  value: number
}

export const useDeviceStore = defineStore('device', () => {
  const devices = ref<Device[]>([
    { id: 1, name: '心电图机 ECG-101', type: '心电图机', status: 'online', location: '内科病房 302', lastUpdate: '2026-04-26 14:30:00', uptime: 98.5, temperature: 25.3, utilization: 75 },
    { id: 2, name: '监护仪 PM-500A', type: '监护仪', status: 'online', location: 'ICU 201', lastUpdate: '2026-04-26 14:30:00', uptime: 99.2, temperature: 26.1, utilization: 92 },
    { id: 3, name: '呼吸机 V-800', type: '呼吸机', status: 'warning', location: 'ICU 202', lastUpdate: '2026-04-26 14:28:00', uptime: 87.3, temperature: 32.5, utilization: 100, battery: 85 },
    { id: 4, name: '除颤器 D-300', type: '除颤器', status: 'maintenance', location: '急诊科 101', lastUpdate: '2026-04-26 12:00:00', uptime: 95.8, temperature: 24.0, utilization: 0 },
    { id: 5, name: '输液泵 INF-100', type: '输液泵', status: 'online', location: '外科病房 405', lastUpdate: '2026-04-26 14:30:00', uptime: 96.7, temperature: 24.8, utilization: 60, battery: 100 },
    { id: 6, name: '监护仪 PM-500B', type: '监护仪', status: 'offline', location: '内科病房 305', lastUpdate: '2026-04-26 10:15:00', uptime: 94.1, temperature: 0, utilization: 0 },
    { id: 7, name: '心电图机 ECG-102', type: '心电图机', status: 'online', location: '心内科 501', lastUpdate: '2026-04-26 14:30:00', uptime: 97.9, temperature: 25.6, utilization: 45 },
    { id: 8, name: '呼吸机 V-700', type: '呼吸机', status: 'online', location: '呼吸科 602', lastUpdate: '2026-04-26 14:30:00', uptime: 98.1, temperature: 26.3, utilization: 85, battery: 92 }
  ])

  const realtimeMetrics = ref<DeviceMetric[]>([])
  const heatmapData = ref<number[][]>([])

  const onlineCount = computed(() => devices.value.filter(d => d.status === 'online').length)
  const warningCount = computed(() => devices.value.filter(d => d.status === 'warning').length)
  const maintenanceCount = computed(() => devices.value.filter(d => d.status === 'maintenance').length)
  const offlineCount = computed(() => devices.value.filter(d => d.status === 'offline').length)
  const totalCount = computed(() => devices.value.length)

  const avgUtilization = computed(() => {
    const onlineDevices = devices.value.filter(d => d.status === 'online')
    if (onlineDevices.length === 0) return 0
    const total = onlineDevices.reduce((sum, d) => sum + d.utilization, 0)
    return Math.round(total / onlineDevices.length)
  })

  const avgUptime = computed(() => {
    if (devices.value.length === 0) return 0
    const total = devices.value.reduce((sum, d) => sum + d.uptime, 0)
    return (total / devices.value.length).toFixed(1)
  })

  function updateDeviceStatus(deviceId: number, status: Device['status']) {
    const device = devices.value.find(d => d.id === deviceId)
    if (device) {
      device.status = status
      device.lastUpdate = new Date().toLocaleString('zh-CN')
    }
  }

  function addRealtimeMetric(value: number) {
    const now = new Date()
    realtimeMetrics.value.push({
      timestamp: now.toLocaleTimeString('zh-CN'),
      value
    })
    if (realtimeMetrics.value.length > 60) {
      realtimeMetrics.value.shift()
    }
  }

  function generateHeatmapData() {
    const data: number[][] = []
    for (let i = 0; i < 7; i++) {
      const row: number[] = []
      for (let j = 0; j < 24; j++) {
        row.push(Math.floor(Math.random() * 100))
      }
      data.push(row)
    }
    heatmapData.value = data
  }

  function getDeviceById(id: number) {
    return devices.value.find(d => d.id === id)
  }

  return {
    devices,
    realtimeMetrics,
    heatmapData,
    onlineCount,
    warningCount,
    maintenanceCount,
    offlineCount,
    totalCount,
    avgUtilization,
    avgUptime,
    updateDeviceStatus,
    addRealtimeMetric,
    generateHeatmapData,
    getDeviceById
  }
})
