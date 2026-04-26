import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface Patient {
  id: number
  name: string
  gender: '男' | '女'
  age: number
  idCard: string
  phone: string
  bedNo: string
  department: string
  doctor: string
  admissionDate: string
  dischargeDate?: string
  status: 'admitted' | 'discharged' | 'transferred' | 'icu'
  diagnosis: string
  allergies: string[]
  devices: number[]
}

export interface PatientFilter {
  keyword?: string
  department?: string
  status?: string
  gender?: string
  startDate?: string
  endDate?: string
}

export const usePatientStore = defineStore('patient', () => {
  const patients = ref<Patient[]>([
    { id: 1, name: '张三', gender: '男', age: 45, idCard: '110101198001011234', phone: '13800138001', bedNo: '内科-302-1', department: '内科', doctor: '王医生', admissionDate: '2026-04-20', status: 'admitted', diagnosis: '冠心病、高血压', allergies: ['青霉素'], devices: [1, 2] },
    { id: 2, name: '李四', gender: '女', age: 62, idCard: '110101196402155678', phone: '13800138002', bedNo: 'ICU-201-1', department: 'ICU', doctor: '李医生', admissionDate: '2026-04-22', status: 'icu', diagnosis: '重症肺炎、呼吸衰竭', allergies: [], devices: [2, 3] },
    { id: 3, name: '王五', gender: '男', age: 35, idCard: '110101199005209012', phone: '13800138003', bedNo: '外科-405-2', department: '外科', doctor: '张医生', admissionDate: '2026-04-18', dischargeDate: '2026-04-25', status: 'discharged', diagnosis: '急性阑尾炎', allergies: ['磺胺类'], devices: [5] },
    { id: 4, name: '赵六', gender: '女', age: 28, idCard: '110101199803123456', phone: '13800138004', bedNo: '呼吸科-602-1', department: '呼吸科', doctor: '陈医生', admissionDate: '2026-04-24', status: 'admitted', diagnosis: '支气管哮喘', allergies: ['花粉', '尘螨'], devices: [8] },
    { id: 5, name: '钱七', gender: '男', age: 55, idCard: '110101197011087890', phone: '13800138005', bedNo: '心内科-501-2', department: '心内科', doctor: '刘医生', admissionDate: '2026-04-21', status: 'admitted', diagnosis: '心肌梗死、心律失常', allergies: [], devices: [7] },
    { id: 6, name: '孙八', gender: '女', age: 72, idCard: '110101195406252345', phone: '13800138006', bedNo: '内科-305-1', department: '内科', doctor: '王医生', admissionDate: '2026-04-19', status: 'admitted', diagnosis: '糖尿病、慢性肾病', allergies: [], devices: [6] },
    { id: 7, name: '周九', gender: '男', age: 48, idCard: '110101197809156789', phone: '13800138007', bedNo: 'ICU-202-1', department: 'ICU', doctor: '李医生', admissionDate: '2026-04-23', status: 'icu', diagnosis: '多发伤、休克', allergies: ['头孢类'], devices: [3, 4] },
    { id: 8, name: '吴十', gender: '女', age: 32, idCard: '110101199402280123', phone: '13800138008', bedNo: '外科-405-1', department: '外科', doctor: '张医生', admissionDate: '2026-04-25', status: 'admitted', diagnosis: '胆囊结石', allergies: [], devices: [5] }
  ])

  const selectedIds = ref<number[]>([])
  const currentFilter = ref<PatientFilter>({})
  const currentPage = ref(1)
  const pageSize = ref(10)

  const departments = computed(() => {
    const deps = new Set(patients.value.map(p => p.department))
    return Array.from(deps)
  })

  const filteredPatients = computed(() => {
    let result = [...patients.value]
    
    if (currentFilter.value.keyword) {
      const keyword = currentFilter.value.keyword.toLowerCase()
      result = result.filter(p => 
        p.name.toLowerCase().includes(keyword) ||
        p.idCard.includes(keyword) ||
        p.phone.includes(keyword) ||
        p.bedNo.includes(keyword)
      )
    }
    
    if (currentFilter.value.department) {
      result = result.filter(p => p.department === currentFilter.value.department)
    }
    
    if (currentFilter.value.status) {
      result = result.filter(p => p.status === currentFilter.value.status)
    }
    
    if (currentFilter.value.gender) {
      result = result.filter(p => p.gender === currentFilter.value.gender)
    }
    
    return result
  })

  const paginatedPatients = computed(() => {
    const start = (currentPage.value - 1) * pageSize.value
    const end = start + pageSize.value
    return filteredPatients.value.slice(start, end)
  })

  const total = computed(() => filteredPatients.value.length)

  function setFilter(filter: PatientFilter) {
    currentFilter.value = { ...currentFilter.value, ...filter }
    currentPage.value = 1
  }

  function resetFilter() {
    currentFilter.value = {}
    currentPage.value = 1
    pageSize.value = 10
    selectedIds.value = []
  }

  function toggleSelection(id: number) {
    const index = selectedIds.value.indexOf(id)
    if (index > -1) {
      selectedIds.value.splice(index, 1)
    } else {
      selectedIds.value.push(id)
    }
  }

  function selectAll() {
    if (selectedIds.value.length === paginatedPatients.value.length) {
      selectedIds.value = []
    } else {
      selectedIds.value = paginatedPatients.value.map(p => p.id)
    }
  }

  function clearSelection() {
    selectedIds.value = []
  }

  function updatePatientStatus(id: number, status: Patient['status']) {
    const patient = patients.value.find(p => p.id === id)
    if (patient) {
      patient.status = status
      if (status === 'discharged') {
        patient.dischargeDate = new Date().toISOString().split('T')[0]
      }
    }
  }

  function getPatientById(id: number) {
    return patients.value.find(p => p.id === id)
  }

  return {
    patients,
    selectedIds,
    currentFilter,
    currentPage,
    pageSize,
    departments,
    filteredPatients,
    paginatedPatients,
    total,
    setFilter,
    resetFilter,
    toggleSelection,
    selectAll,
    clearSelection,
    updatePatientStatus,
    getPatientById
  }
})
