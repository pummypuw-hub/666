export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export interface PageResponse<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

export interface DeviceStatus {
  value: string
  label: string
  color: string
  type: 'success' | 'warning' | 'danger' | 'info'
}

export interface PatientStatus {
  value: string
  label: string
  color: string
  type: 'success' | 'warning' | 'danger' | 'primary' | 'info'
}

export const DEVICE_STATUS: DeviceStatus[] = [
  { value: 'online', label: '在线', color: '#00cc99', type: 'success' },
  { value: 'warning', label: '告警', color: '#ffcc00', type: 'warning' },
  { value: 'maintenance', label: '维护中', color: '#9966ff', type: 'info' },
  { value: 'offline', label: '离线', color: '#ff4444', type: 'danger' }
]

export const PATIENT_STATUS: PatientStatus[] = [
  { value: 'admitted', label: '住院中', color: '#3399ff', type: 'primary' },
  { value: 'icu', label: 'ICU', color: '#ff4444', type: 'danger' },
  { value: 'transferred', label: '转科', color: '#ffcc00', type: 'warning' },
  { value: 'discharged', label: '已出院', color: '#00cc99', type: 'success' }
]

export interface ChartTheme {
  backgroundColor: string
  textColor: string
  lineColor: string
  areaColor: string
  colors: string[]
}

export const MEDICAL_CHART_THEME: ChartTheme = {
  backgroundColor: 'transparent',
  textColor: '#99b8d6',
  lineColor: '#2a4a6a',
  areaColor: 'rgba(51, 153, 255, 0.1)',
  colors: [
    '#3399ff',
    '#00cc99',
    '#ffcc00',
    '#ff4444',
    '#9966ff',
    '#ff9933',
    '#00ccff',
    '#ff66b2'
  ]
}
