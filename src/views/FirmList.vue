<template>
  <div class="firm-container">
    <div class="card">
      <div class="card-header">
        <span>公司管理</span>
        <button class="btn btn-text" @click="handleAdd">添加公司</button>
      </div>

      <div class="card-body">
        <!-- 搜索框 -->
        <div class="search-box">
          <div class="search-input-wrapper">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="请输入公司名称搜索"
              style="width: 200px"
              @keyup.enter="handleSearch"
            />
            <button class="search-button" @click="handleSearch">
              <Icon name="Search" size="16px" />
            </button>
          </div>
        </div>

        <!-- 公司列表 -->
        <div v-if="loading" class="loading">加载中...</div>
        <table class="table" v-else>
          <thead>
            <tr>
              <th style="width: 80px">ID</th>
              <th style="width: 150px">公司名称</th>
              <th style="width: 120px">市值</th>
              <th style="width: 120px">上市时间</th>
              <th>企业介绍</th>
              <th style="width: 200px">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="firm in firmList" :key="firm.firmid">
              <td>{{ firm.firmid }}</td>
              <td>{{ firm.firmname }}</td>
              <td>{{ firm.marketvalue || '-' }}</td>
              <td>{{ firm.markettime || '-' }}</td>
              <td class="intro-cell" :title="firm.firmintro || '暂无介绍'">
                {{ firm.firmintro || '暂无介绍' }}
              </td>
              <td>
                <button class="btn btn-small" @click="handleEdit(firm)">编辑</button>
                <button class="btn btn-small btn-danger" @click="handleDelete(firm)">删除</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 添加/编辑对话框 -->
    <div v-if="dialogVisible" class="dialog-overlay" @click.self="dialogVisible = false">
      <div class="dialog">
        <div class="dialog-header">
          <h3>{{ dialogTitle }}</h3>
        </div>
        <div class="dialog-body">
          <form @submit.prevent="submitForm" ref="firmForm">
            <div class="form-item">
              <label>公司名称 <span class="required">*</span></label>
              <input
                v-model="firmForm.firmname"
                type="text"
                :class="{ 'error': errors.firmname }"
              />
              <span v-if="errors.firmname" class="error-message">{{ errors.firmname }}</span>
            </div>
            <div class="form-item">
              <label>市值</label>
              <input
                v-model="firmForm.marketvalue"
                type="text"
                placeholder="请输入市值"
              />
            </div>
            <div class="form-item">
              <label>上市时间</label>
              <input
                v-model="firmForm.markettime"
                type="date"
                value-format="YYYY-MM-DD"
              />
            </div>
            <div class="form-item">
              <label>企业介绍</label>
              <textarea
                v-model="firmForm.firmintro"
                rows="4"
                placeholder="请输入企业介绍"
              ></textarea>
            </div>
          </form>
        </div>
        <div class="dialog-footer">
          <button type="button" class="btn" @click="dialogVisible = false">取 消</button>
          <button type="button" class="btn btn-primary" @click="submitForm">确 定</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import Icon from '@/components/icons/Icon.vue'
import { ElMessage, ElMessageBox } from '@/utils/message'
import { getFirmList, addFirm, updateFirm, deleteFirm, searchFirm } from '@/api/firm'

const firmList = ref([])
const loading = ref(false)
const searchQuery = ref('')
const dialogVisible = ref(false)
const dialogTitle = ref('添加公司')
const firmForm = ref({
  firmid: null,
  firmname: '',
  marketvalue: '',
  markettime: '',
  firmintro: ''
})
const firmFormRef = ref(null)
const errors = reactive({})

const rules = {
  firmname: [
    { required: true, message: '请输入公司名称', trigger: 'blur' }
  ]
}

const validateForm = () => {
  Object.keys(errors).forEach(key => delete errors[key])
  let valid = true

  if (rules.firmname[0].required && !firmForm.value.firmname) {
    errors.firmname = rules.firmname[0].message
    valid = false
  }

  return valid
}

const fetchFirmList = async () => {
  loading.value = true
  try {
    const response = await getFirmList()
    firmList.value = response.data
  } catch (error) {
    ElMessage.error('获取公司列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  if (!searchQuery.value) {
    fetchFirmList()
    return
  }
  loading.value = true
  searchFirm(searchQuery.value)
    .then(response => {
      firmList.value = response.data
    })
    .catch(error => {
      ElMessage.error('搜索失败')
    })
    .finally(() => {
      loading.value = false
    })
}

const handleAdd = () => {
  dialogTitle.value = '添加公司'
  firmForm.value = {
    firmid: null,
    firmname: '',
    marketvalue: '',
    markettime: '',
    firmintro: ''
  }
  Object.keys(errors).forEach(key => delete errors[key])
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑公司'
  firmForm.value = {
    firmid: row.firmid,
    firmname: row.firmname,
    marketvalue: row.marketvalue,
    markettime: row.markettime,
    firmintro: row.firmintro
  }
  Object.keys(errors).forEach(key => delete errors[key])
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm(
    '确认删除该公司吗？',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    deleteFirm(row.firmid)
      .then(response => {
        ElMessage.success(response.data.message)
        fetchFirmList()
      })
      .catch(error => {
        ElMessage.error('删除失败')
      })
  }).catch(() => {})
}

const submitForm = () => {
  if (validateForm()) {
    console.log('firmForm.value.firmid222', firmForm.value.firmid)
    if (firmForm.value.firmid) {
      // 更新
      updateFirm(firmForm.value)
        .then(response => {
          ElMessage.success('更新成功')
          dialogVisible.value = false
          fetchFirmList()
        })
        .catch(error => {
          ElMessage.error('更新失败')
        })
    } else {
      // 添加
      addFirm(firmForm.value)
        .then(response => {
          ElMessage.success('添加成功')
          dialogVisible.value = false
          fetchFirmList()
        })
        .catch(error => {
          ElMessage.error('添加失败')
        })
    }
  }
}

onMounted(() => {
  fetchFirmList()
})
</script>

<style scoped>
.firm-container {
  padding: 20px;
}

.card {
  background: white;
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #e4e7ed;
}

.card-body {
  padding: 20px;
}

.search-box {
  margin-bottom: 20px;
}

.search-input-wrapper {
  display: flex;
  width: 200px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  overflow: hidden;
}

.search-input-wrapper input {
  flex: 1;
  padding: 10px 15px;
  border: none;
  outline: none;
}

.search-button {
  padding: 10px 15px;
  border: none;
  background: #409eff;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.search-button:hover {
  background: #66b1ff;
}

.loading {
  text-align: center;
  padding: 40px;
  color: #909399;
}

.table {
  width: 100%;
  border-collapse: collapse;
}

.table thead {
  background: #f5f7fa;
}

.table th,
.table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #e4e7ed;
}

.table th {
  font-weight: 600;
  color: #606266;
}

.intro-cell {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 300px;
}

.btn {
  padding: 9px 15px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: white;
  color: #606266;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 14px;
}

.btn:hover {
  border-color: #409eff;
  color: #409eff;
}

.btn-text {
  border: none;
  background: transparent;
  color: #409eff;
  padding: 0;
}

.btn-text:hover {
  background: transparent;
  color: #66b1ff;
}

.btn-primary {
  background: #409eff;
  color: white;
  border-color: #409eff;
}

.btn-primary:hover {
  background: #66b1ff;
  border-color: #66b1ff;
  color: white;
}

.btn-danger {
  background: #f56c6c;
  color: white;
  border-color: #f56c6c;
}

.btn-danger:hover {
  background: #f78989;
  border-color: #f78989;
  color: white;
}

.btn-small {
  padding: 5px 10px;
  font-size: 12px;
  margin-right: 5px;
}

.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  animation: fadeIn 0.3s;
}

.dialog {
  background: white;
  border-radius: 4px;
  width: 50%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  animation: scaleIn 0.3s;
}

.dialog-header {
  padding: 20px;
  border-bottom: 1px solid #e4e7ed;
}

.dialog-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
}

.dialog-body {
  padding: 20px;
}

.form-item {
  margin-bottom: 20px;
}

.form-item label {
  display: block;
  margin-bottom: 8px;
  color: #606266;
  font-size: 14px;
}

.required {
  color: #f56c6c;
}

.form-item input,
.form-item textarea {
  width: 100%;
  padding: 10px 15px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  outline: none;
  box-sizing: border-box;
}

.form-item input:focus,
.form-item textarea:focus {
  border-color: #409eff;
}

.form-item input.error,
.form-item textarea.error {
  border-color: #f56c6c;
}

.error-message {
  display: block;
  color: #f56c6c;
  font-size: 12px;
  margin-top: 5px;
}

.dialog-footer {
  padding: 20px;
  border-top: 1px solid #e4e7ed;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
