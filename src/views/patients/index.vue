<template>
  <div class="patients-container">
    <div class="page-header mb-6">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold text-white mb-1">患者数据中心</h2>
          <p class="text-[#99b8d6] text-sm">Patient Data Center - 患者信息管理与多维度筛选</p>
        </div>
        <div class="flex items-center gap-3">
          <el-button type="primary" :icon="Plus" @click="handleAdd">
            新增患者
          </el-button>
          <el-button type="warning" :icon="Upload">
            批量导入
          </el-button>
          <el-button type="success" :icon="Download">
            导出数据
          </el-button>
        </div>
      </div>
    </div>
    
    <div class="filter-card medical-card mb-6">
      <div class="p-5">
        <el-form :inline="true" :model="filterForm" class="filter-form">
          <el-form-item label="关键词">
            <el-input
              v-model="filterForm.keyword"
              placeholder="姓名、身份证号、电话、床号"
              clearable
              :prefix-icon="Search"
              style="width: 240px"
            />
          </el-form-item>
          
          <el-form-item label="科室">
            <el-select
              v-model="filterForm.department"
              placeholder="请选择科室"
              clearable
              style="width: 150px"
            >
              <el-option
                v-for="dept in departments"
                :key="dept"
                :label="dept"
                :value="dept"
              />
            </el-select>
          </el-form-item>
          
          <el-form-item label="状态">
            <el-select
              v-model="filterForm.status"
              placeholder="请选择状态"
              clearable
              style="width: 150px"
            >
              <el-option label="住院中" value="admitted" />
              <el-option label="ICU" value="icu" />
              <el-option label="转科" value="transferred" />
              <el-option label="已出院" value="discharged" />
            </el-select>
          </el-form-item>
          
          <el-form-item label="性别">
            <el-select
              v-model="filterForm.gender"
              placeholder="请选择性别"
              clearable
              style="width: 120px"
            >
              <el-option label="男" value="男" />
              <el-option label="女" value="女" />
            </el-select>
          </el-form-item>
          
          <el-form-item>
            <el-button type="primary" :icon="Search" @click="handleSearch">
              搜索
            </el-button>
            <el-button :icon="Refresh" @click="handleReset">
              重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
    
    <div class="table-card medical-card">
      <div class="medical-card-header">
        <div class="medical-card-title">
          <el-icon class="text-medical-cyan"><User /></el-icon>
          患者列表
          <el-tag type="info" size="small" effect="plain" class="ml-2">
            共 {{ total }} 条记录
          </el-tag>
        </div>
        <div class="batch-operations" v-if="selectedIds.length > 0">
          <span class="text-[#99b8d6] mr-3">
            已选择 <span class="text-medical-cyan font-bold">{{ selectedIds.length }}</span> 项
          </span>
          <el-button type="warning" size="small" :icon="Transfer">
            批量转科
          </el-button>
          <el-button type="success" size="small" :icon="Check">
            批量出院
          </el-button>
          <el-button type="danger" size="small" :icon="Delete">
            批量删除
          </el-button>
          <el-button type="info" size="small" :icon="Close" @click="clearSelection">
            取消
          </el-button>
        </div>
      </div>
      
      <div class="p-4">
        <el-table
          :data="paginatedPatients"
          v-loading="loading"
          style="width: 100%"
          @selection-change="handleSelectionChange"
          stripe
          @row-click="handleRowClick"
          :row-class-name="getRowClassName"
        >
          <el-table-column type="selection" width="50" align="center" />
          
          <el-table-column prop="id" label="ID" width="80" align="center" />
          
          <el-table-column prop="name" label="患者信息" min-width="180">
            <template #default="{ row }">
              <div class="patient-info flex items-center gap-3">
                <el-avatar
                  :size="44"
                  :class="row.gender === '男' ? 'bg-medical-blue/20' : 'bg-medical-cyan/20'"
                >
                  <el-icon :class="row.gender === '男' ? 'text-medical-blue' : 'text-medical-cyan'">
                    {{ row.gender === '男' ? 'Male' : 'Female' }}
                  </el-icon>
                </el-avatar>
                <div>
                  <div class="text-white font-medium flex items-center gap-2">
                    {{ row.name }}
                    <el-tag :type="row.gender === '男' ? 'primary' : 'danger'" size="mini">
                      {{ row.gender }}
                    </el-tag>
                    <span class="text-[#99b8d6] text-sm">{{ row.age }}岁</span>
                  </div>
                  <div class="text-xs text-[#6688aa] mt-1">
                    身份证: {{ maskIdCard(row.idCard) }}
                  </div>
                </div>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column prop="phone" label="联系电话" width="130">
            <template #default="{ row }">
              <span class="text-[#99b8d6]">{{ maskPhone(row.phone) }}</span>
            </template>
          </el-table-column>
          
          <el-table-column prop="bedNo" label="床号" width="120">
            <template #default="{ row }">
              <el-tag type="info" size="small" effect="plain">
                {{ row.bedNo }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column prop="department" label="科室" width="100">
            <template #default="{ row }">
              <span class="text-white">{{ row.department }}</span>
            </template>
          </el-table-column>
          
          <el-table-column prop="doctor" label="主治医生" width="100">
            <template #default="{ row }">
              <span class="text-[#99b8d6]">{{ row.doctor }}</span>
            </template>
          </el-table-column>
          
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" size="small" effect="dark">
                {{ getStatusLabel(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column prop="admissionDate" label="入院日期" width="120">
            <template #default="{ row }">
              <span class="text-[#99b8d6]">{{ row.admissionDate }}</span>
            </template>
          </el-table-column>
          
          <el-table-column label="操作" width="180" fixed="right" align="center">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click.stop="handleView(row)">
                详情
              </el-button>
              <el-button type="warning" link size="small" @click.stop="handleEdit(row)">
                编辑
              </el-button>
              <el-button type="danger" link size="small" @click.stop="handleDelete(row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <div class="pagination-container mt-4 flex items-center justify-between">
          <div class="text-[#99b8d6] text-sm">
            显示 {{ (currentPage - 1) * pageSize + 1 }} -
            {{ Math.min(currentPage * pageSize, total) }} 条，
            共 {{ total }} 条记录
          </div>
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="total"
            layout="sizes, prev, pager, next, jumper"
            background
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>
    
    <el-dialog
      v-model="detailVisible"
      :title="`患者详情 - ${currentPatient?.name || ''}`"
      width="800px"
      :close-on-click-modal="false"
    >
      <div class="patient-detail" v-if="currentPatient">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="患者姓名">{{ currentPatient.name }}</el-descriptions-item>
          <el-descriptions-item label="性别">{{ currentPatient.gender }}</el-descriptions-item>
          <el-descriptions-item label="年龄">{{ currentPatient.age }}岁</el-descriptions-item>
          <el-descriptions-item label="身份证号">{{ currentPatient.idCard }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ currentPatient.phone }}</el-descriptions-item>
          <el-descriptions-item label="床号">{{ currentPatient.bedNo }}</el-descriptions-item>
          <el-descriptions-item label="科室">{{ currentPatient.department }}</el-descriptions-item>
          <el-descriptions-item label="主治医生">{{ currentPatient.doctor }}</el-descriptions-item>
          <el-descriptions-item label="入院日期">{{ currentPatient.admissionDate }}</el-descriptions-item>
          <el-descriptions-item label="出院日期">{{ currentPatient.dischargeDate || '-' }}</el-descriptions-item>
          <el-descriptions-item label="当前状态">
            <el-tag :type="getStatusType(currentPatient.status)" effect="dark">
              {{ getStatusLabel(currentPatient.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="过敏史">
            <template v-if="currentPatient.allergies.length > 0">
              <el-tag
                v-for="(allergy, index) in currentPatient.allergies"
                :key="index"
                type="danger"
                size="small"
                effect="plain"
                class="mr-1"
              >
                {{ allergy }}
              </el-tag>
            </template>
            <span v-else class="text-[#6688aa]">无</span>
          </el-descriptions-item>
          <el-descriptions-item label="诊断" :span="2">
            <span class="text-white">{{ currentPatient.diagnosis }}</span>
          </el-descriptions-item>
        </el-descriptions>
        
        <div class="mt-6">
          <h4 class="text-white font-medium mb-3">关联设备</h4>
          <el-table :data="relatedDevices" style="width: 100%" size="small">
            <el-table-column prop="name" label="设备名称" />
            <el-table-column prop="type" label="设备类型" />
            <el-table-column prop="location" label="位置" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)" size="small" effect="dark">
                  {{ getStatusLabel(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button type="primary" @click="handleEdit(currentPatient)">编辑</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { usePatientStore } from '@/stores/patient'
import { useDeviceStore } from '@/stores/device'
import type { Patient } from '@/stores/patient'
import { ElMessage, ElMessageBox, type TableSelection } from 'element-plus'

const patientStore = usePatientStore()
const deviceStore = useDeviceStore()

const loading = ref(false)
const detailVisible = ref(false)
const currentPatient = ref<Patient | null>(null)

const filterForm = reactive({
  keyword: '',
  department: '',
  status: '',
  gender: ''
})

const departments = computed(() => patientStore.departments)
const paginatedPatients = computed(() => patientStore.paginatedPatients)
const total = computed(() => patientStore.total)
const currentPage = computed({
  get: () => patientStore.currentPage,
  set: (val) => { patientStore.currentPage = val }
})
const pageSize = computed({
  get: () => patientStore.pageSize,
  set: (val) => { patientStore.pageSize = val }
})
const selectedIds = computed(() => patientStore.selectedIds)

const relatedDevices = computed(() => {
  if (!currentPatient.value) return []
  return deviceStore.devices.filter(d => currentPatient.value?.devices.includes(d.id))
})

function maskIdCard(idCard: string) {
  if (!idCard || idCard.length < 8) return idCard
  return idCard.slice(0, 6) + '********' + idCard.slice(-4)
}

function maskPhone(phone: string) {
  if (!phone || phone.length < 7) return phone
  return phone.slice(0, 3) + '****' + phone.slice(-4)
}

function getStatusType(status: string) {
  const map: Record<string, string> = {
    admitted: 'primary',
    icu: 'danger',
    transferred: 'warning',
    discharged: 'success'
  }
  return map[status] || 'info'
}

function getStatusLabel(status: string) {
  const map: Record<string, string> = {
    admitted: '住院中',
    icu: 'ICU',
    transferred: '转科',
    discharged: '已出院'
  }
  return map[status] || '未知'
}

function getRowClassName({ row }: { row: Patient }) {
  if (row.status === 'icu') return 'icu-row'
  if (row.status === 'discharged') return 'discharged-row'
  return ''
}

function handleSearch() {
  loading.value = true
  setTimeout(() => {
    patientStore.setFilter({
      keyword: filterForm.keyword || undefined,
      department: filterForm.department || undefined,
      status: filterForm.status || undefined,
      gender: filterForm.gender || undefined
    })
    loading.value = false
    ElMessage.success('搜索完成')
  }, 500)
}

function handleReset() {
  filterForm.keyword = ''
  filterForm.department = ''
  filterForm.status = ''
  filterForm.gender = ''
  patientStore.resetFilter()
  ElMessage.success('已恢复默认筛选条件')
}

function handleSelectionChange(selection: TableSelection[]) {
  patientStore.selectedIds.splice(0, patientStore.selectedIds.length, ...selection.map((item: any) => item.id))
}

function clearSelection() {
  patientStore.clearSelection()
}

function handleRowClick(row: Patient) {
  handleView(row)
}

function handleView(row: Patient) {
  currentPatient.value = row
  detailVisible.value = true
}

function handleEdit(row?: Patient) {
  if (row) {
    ElMessage.info(`编辑患者: ${row.name}`)
  } else {
    ElMessage.info('新增患者')
  }
}

function handleAdd() {
  handleEdit()
}

function handleDelete(row: Patient) {
  ElMessageBox.confirm(
    `确定要删除患者 "${row.name}" 吗？此操作不可恢复。`,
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
}

function handleSizeChange(val: number) {
  patientStore.pageSize = val
}

function handleCurrentChange(val: number) {
  patientStore.currentPage = val
}
</script>

<style lang="scss" scoped>
.patients-container {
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

.filter-form {
  :deep(.el-form-item) {
    margin-bottom: 0;
  }
}

.patient-info {
  cursor: pointer;
}

.pagination-container {
  :deep(.el-pagination) {
    .btn-prev, .btn-next {
      background-color: #1a2f4d;
    }
    
    .el-pager li {
      background-color: #1a2f4d;
      
      &.active {
        background-color: #0066cc;
      }
      
      &:hover:not(.active) {
        background-color: #2a4a6a;
      }
    }
  }
}

.patient-detail {
  :deep(.el-descriptions) {
    --el-descriptions-item-label-bg-color: #1a2f4d;
    --el-descriptions-item-content-bg-color: #132238;
    --el-descriptions-border-color: #2a4a6a;
    --el-descriptions-item-label-color: #99b8d6;
    --el-descriptions-text-color: #e6e6e6;
  }
}

:deep(.el-table) {
  .icu-row {
    background-color: rgba(255, 68, 68, 0.05) !important;
  }
  
  .discharged-row {
    opacity: 0.6;
  }
  
  .el-table__row:hover {
    .el-table__cell {
      background-color: rgba(51, 153, 255, 0.05) !important;
    }
  }
}

.batch-operations {
  animation: fadeIn 0.3s ease-out;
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
