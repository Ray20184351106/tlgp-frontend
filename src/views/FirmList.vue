<template>
  <div class="firm-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>公司管理</span>
          <el-button type="text" @click="handleAdd">添加公司</el-button>
        </div>
      </template>

      <!-- 搜索框 -->
      <div class="search-box">
        <el-input
          v-model="searchQuery"
          placeholder="请输入公司名称搜索"
          style="width: 200px"
          @keyup.enter="handleSearch"
        >
          <template #append>
            <el-button @click="handleSearch">
              <el-icon><Search /></el-icon>
            </el-button>
          </template>
        </el-input>
      </div>

      <!-- 公司列表 -->
      <el-table :data="firmList" style="width: 100%" v-loading="loading">
        <el-table-column prop="firmid" label="ID" width="80"></el-table-column>
        <el-table-column prop="firmname" label="公司名称" width="150"></el-table-column>
        <el-table-column prop="marketvalue" label="市值" width="120">
          <template #default="scope">
            {{ scope.row.marketvalue || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="markettime" label="上市时间" width="120">
          <template #default="scope">
            {{ scope.row.markettime || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="firmintro" label="企业介绍">
          <template #default="scope">
            <el-tooltip
              effect="dark"
              :content="scope.row.firmintro || '暂无介绍'"
              placement="top"
              :show-after="500"
            >
              <span class="intro-text">{{ scope.row.firmintro || '暂无介绍' }}</span>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button size="small" type="danger" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 添加/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="50%">
      <el-form :model="firmForm" :rules="rules" ref="firmForm" label-width="100px">
        <el-form-item label="公司名称" prop="firmname">
          <el-input v-model="firmForm.firmname"></el-input>
        </el-form-item>
        <el-form-item label="市值">
          <el-input v-model="firmForm.marketvalue" placeholder="请输入市值"></el-input>
        </el-form-item>
        <el-form-item label="上市时间">
          <el-date-picker
            v-model="firmForm.markettime"
            type="date"
            placeholder="选择上市时间"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="企业介绍">
          <el-input
            type="textarea"
            v-model="firmForm.firmintro"
            :rows="4"
            placeholder="请输入企业介绍"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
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

const rules = {
  firmname: [
    { required: true, message: '请输入公司名称', trigger: 'blur' }
  ]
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
  firmFormRef.value.validate(valid => {
    if (valid) {
      console.log('firmForm.value.firmid222',firmForm.value.firmid)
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
  })
}

onMounted(() => {
  fetchFirmList()
})
</script>

<style scoped>
.firm-container {
  padding: 20px;
}
.search-box {
  margin-bottom: 20px;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.intro-text {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>