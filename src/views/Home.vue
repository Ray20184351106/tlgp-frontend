<template>
  <div class="home-container">
    <div class="container">
      <header class="header">
        <div class="header-content">
          <div class="left">
            <h2>股票信息查看系统</h2>
            <div class="search-input-wrapper">
              <input
                v-model="searchQuery"
                type="text"
                placeholder="搜索股票代码/名称"
                class="search-input"
                @keyup.enter="handleSearch"
              />
              <button class="search-button" @click="handleSearch">
                <Icon name="Search" size="16px" />
              </button>
            </div>
          </div>
          <div class="right">
            <span class="welcome-text">欢迎回来，{{ username }}</span>
            <button class="btn btn-danger" @click="handleLogout">退出登录</button>
          </div>
        </div>
      </header>

      <main class="main">
        <!-- 市场指数展示 -->
        <div class="market-indices">
          <div class="index-card">
            <div class="card-header">
              <span>上证指数</span>
              <span class="price up">3,386.23</span>
            </div>
            <div class="index-content">
              <span class="change up">+21.32</span>
              <span class="change-percent up">+0.63%</span>
            </div>
          </div>
          <div class="index-card">
            <div class="card-header">
              <span>深证成指</span>
              <span class="price down">11,236.32</span>
            </div>
            <div class="index-content">
              <span class="change down">-52.65</span>
              <span class="change-percent down">-0.47%</span>
            </div>
          </div>
          <div class="index-card">
            <div class="card-header">
              <span>创业板指</span>
              <span class="price up">2,286.45</span>
            </div>
            <div class="index-content">
              <span class="change up">+15.78</span>
              <span class="change-percent up">+0.69%</span>
            </div>
          </div>
        </div>

        <!-- 公司列表 -->
        <div class="card stock-list-card">
          <div class="card-header">
            <span>公司列表</span>
            <button class="btn btn-primary" @click="handleAddFirm">添加公司</button>
          </div>
          <div class="card-body">
            <div v-if="loading" class="loading">加载中...</div>
            <table class="table" v-else>
              <thead>
                <tr>
                  <th style="width: 100px">公司ID</th>
                  <th style="width: 150px">公司名称</th>
                  <th style="width: 120px">市值</th>
                  <th style="width: 120px">上市时间</th>
                  <th>公司介绍</th>
                  <th style="width: 200px">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="firm in firmList" :key="firm.firmid">
                  <td>{{ firm.firmid }}</td>
                  <td>{{ firm.firmname }}</td>
                  <td>{{ firm.marketvalue }}</td>
                  <td>{{ firm.markettime }}</td>
                  <td class="intro-cell" :title="firm.firmintro">{{ firm.firmintro }}</td>
                  <td>
                    <button class="btn btn-small" @click="handleEditFirm(firm)">编辑</button>
                    <button class="btn btn-small btn-danger" @click="handleDeleteFirm(firm)">删除</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 热门股票 -->
        <div class="card hot-stocks-card">
          <div class="card-header">
            <span>热门股票</span>
            <div class="radio-group">
              <label class="radio-button" :class="{ active: hotStockType === 'turnover' }">
                <input type="radio" v-model="hotStockType" value="turnover" />
                <span>换手率</span>
              </label>
              <label class="radio-button" :class="{ active: hotStockType === 'increase' }">
                <input type="radio" v-model="hotStockType" value="increase" />
                <span>涨幅榜</span>
              </label>
              <label class="radio-button" :class="{ active: hotStockType === 'decrease' }">
                <input type="radio" v-model="hotStockType" value="decrease" />
                <span>跌幅榜</span>
              </label>
            </div>
          </div>
          <div class="card-body">
            <table class="table">
              <thead>
                <tr>
                  <th style="width: 120px">股票代码</th>
                  <th style="width: 120px">股票名称</th>
                  <th style="width: 100px">最新价</th>
                  <th style="width: 100px">涨跌幅</th>
                  <th>换手率</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(stock, index) in hotStocks" :key="index">
                  <td>{{ stock.code }}</td>
                  <td>{{ stock.name }}</td>
                  <td :class="{ 'up': stock.change > 0, 'down': stock.change < 0 }">
                    {{ stock.price }}
                  </td>
                  <td :class="{ 'up': stock.change > 0, 'down': stock.change < 0 }">
                    {{ stock.changePercent }}%
                  </td>
                  <td>{{ stock.turnoverRate }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <!-- 添加/编辑对话框 -->
      <div v-if="dialogVisible" class="dialog-overlay" @click.self="dialogVisible = false">
        <div class="dialog">
          <div class="dialog-header">
            <h3>{{ dialogTitle }}</h3>
          </div>
          <div class="dialog-body">
            <form @submit.prevent="submitForm" ref="firmFormRef">
              <div class="form-item">
                <label>公司名称 <span class="required">*</span></label>
                <input
                  v-model="firmForm.firmname"
                  type="text"
                  placeholder="请输入公司名称"
                  :class="{ 'error': errors.firmname }"
                />
                <span v-if="errors.firmname" class="error-message">{{ errors.firmname }}</span>
              </div>
              <div class="form-item">
                <label>市值 <span class="required">*</span></label>
                <div class="input-group">
                  <input
                    v-model="firmForm.marketvalue"
                    type="text"
                    placeholder="请输入市值"
                    :class="{ 'error': errors.marketvalue }"
                  />
                  <span class="input-append">亿元</span>
                </div>
                <span v-if="errors.marketvalue" class="error-message">{{ errors.marketvalue }}</span>
              </div>
              <div class="form-item">
                <label>上市时间 <span class="required">*</span></label>
                <input
                  v-model="firmForm.markettime"
                  type="date"
                  :class="{ 'error': errors.markettime }"
                />
                <span v-if="errors.markettime" class="error-message">{{ errors.markettime }}</span>
              </div>
              <div class="form-item">
                <label>公司介绍 <span class="required">*</span></label>
                <textarea
                  v-model="firmForm.firmintro"
                  rows="4"
                  placeholder="请输入公司介绍"
                  :class="{ 'error': errors.firmintro }"
                ></textarea>
                <span v-if="errors.firmintro" class="error-message">{{ errors.firmintro }}</span>
              </div>
            </form>
          </div>
          <div class="dialog-footer">
            <button type="button" class="btn" @click="dialogVisible = false">取 消</button>
            <button type="button" class="btn btn-primary" @click="submitForm">确 定</button>
          </div>
        </div>
      </div>

      <footer class="footer">
        <div class="disclaimer">
          📜 免责声明：本网站数据仅供参考，不构成投资建议。股市有风险，入市需谨慎。
        </div>
        <div class="links">
          <a href="#" @click.prevent="showPrivacyPolicy">🔒 隐私政策</a> |
          <a href="#" @click.prevent="showUserAgreement">用户协议</a>
        </div>
      </footer>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { ElMessage, ElMessageBox } from '@/utils/message'
import Icon from '@/components/icons/Icon.vue'
import { getFirmList, addFirm, updateFirm, deleteFirm } from '@/api/firm'

const router = useRouter()
const userStore = useUserStore()
const username = localStorage.getItem('username') || '用户'

// 搜索相关
const searchQuery = ref('')
const handleSearch = () => {
  if (!searchQuery.value) {
    ElMessage.warning('请输入搜索内容')
    return
  }
  // 暂时只显示提示信息
  ElMessage.info('搜索功能开发中')
}

// firm表格相关
const firmList = ref([])
const loading = ref(false)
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

// 表单验证规则
const rules = {
  firmname: [
    { required: true, message: '请输入公司名称', trigger: 'blur' }
  ],
  marketvalue: [
    { required: true, message: '请输入市值', trigger: 'blur' }
  ],
  markettime: [
    { required: true, message: '请选择上市时间', trigger: 'change' }
  ],
  firmintro: [
    { required: true, message: '请输入公司介绍', trigger: 'blur' }
  ]
}

// 表单验证函数
const validateForm = () => {
  Object.keys(errors).forEach(key => delete errors[key])
  let valid = true

  if (rules.firmname[0].required && !firmForm.value.firmname) {
    errors.firmname = rules.firmname[0].message
    valid = false
  }
  if (rules.marketvalue[0].required && !firmForm.value.marketvalue) {
    errors.marketvalue = rules.marketvalue[0].message
    valid = false
  }
  if (rules.markettime[0].required && !firmForm.value.markettime) {
    errors.markettime = rules.markettime[0].message
    valid = false
  }
  if (rules.firmintro[0].required && !firmForm.value.firmintro) {
    errors.firmintro = rules.firmintro[0].message
    valid = false
  }

  return valid
}

const fetchFirmList = async () => {
  loading.value = true
  try {
    const response = await getFirmList()
    console.log('API响应数据:', response)
    if (response.length > 0) {
      firmList.value = response
    } else {
      ElMessage.error(response.message || '获取数据失败')
    }
  } catch (error) {
    console.error('获取公司列表错误:', error)
    ElMessage.error('获取公司列表失败: ' + (error.message || '未知错误'))
  } finally {
    loading.value = false
  }
}

const handleAddFirm = () => {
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

const handleEditFirm = (row) => {
  dialogTitle.value = '编辑公司'
  console.log('row', row)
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

const handleDeleteFirm = (row) => {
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
        ElMessage.success('删除成功')
        fetchFirmList()
      })
      .catch(error => {
        ElMessage.error('删除失败')
      })
  }).catch(() => {})
}

const submitForm = () => {
  if (validateForm()) {
    console.log('firmForm.value.firmid', firmForm.value.firmid)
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

// 热门股票相关
const hotStockType = ref('turnover')
const hotStocks = ref([
  {
    code: '000001',
    name: '平安银行',
    price: '15.23',
    change: '0.52',
    changePercent: '3.42',
    turnoverRate: '2.5%'
  },
  // 添加更多示例数据
])

const handleLogout = () => {
  userStore.logout()
  ElMessage.success('退出登录成功')
  router.push('/login')
}

// 隐私政策弹窗
const showPrivacyPolicy = () => {
  ElMessageBox.alert(
    '隐私政策内容...',
    '隐私政策',
    {
      confirmButtonText: '我知道了',
      customClass: 'policy-dialog'
    }
  )
}

// 用户协议弹窗
const showUserAgreement = () => {
  ElMessageBox.alert(
    '用户协议内容...',
    '用户协议',
    {
      confirmButtonText: '我知道了',
      customClass: 'policy-dialog'
    }
  )
}

// 在组件挂载时获取公司列表
onMounted(() => {
  fetchFirmList()
})
</script>

<style scoped>
.home-container {
  height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
}

.container {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.header {
  background-color: #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.12);
  padding: 0 20px;
  height: 60px;
  display: flex;
  align-items: center;
}

.header-content {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-content .left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.header-content .left h2 {
  margin: 0;
  font-size: 20px;
}

.search-input-wrapper {
  display: flex;
  width: 300px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  overflow: hidden;
}

.search-input-wrapper .search-input {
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

.header-content .right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.welcome-text {
  font-size: 14px;
  color: #606266;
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

.main {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.market-indices {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.index-card {
  background: white;
  border-radius: 4px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.index-card .card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e4e7ed;
}

.index-content {
  display: flex;
  gap: 10px;
}

.card {
  background: white;
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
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
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.radio-group {
  display: flex;
  gap: 0;
}

.radio-button {
  display: inline-block;
  padding: 8px 15px;
  border: 1px solid #dcdfe6;
  background: white;
  cursor: pointer;
  transition: all 0.3s;
  margin-left: -1px;
}

.radio-button:first-child {
  border-radius: 4px 0 0 4px;
  margin-left: 0;
}

.radio-button:last-child {
  border-radius: 0 4px 4px 0;
}

.radio-button input {
  display: none;
}

.radio-button.active {
  background: #409eff;
  color: white;
  border-color: #409eff;
  z-index: 1;
}

.up {
  color: #f56c6c;
}

.down {
  color: #67c23a;
}

.price {
  font-size: 20px;
  font-weight: bold;
}

.change,
.change-percent {
  font-size: 14px;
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

.input-group {
  display: flex;
}

.input-group input {
  border-radius: 4px 0 0 4px;
}

.input-append {
  padding: 10px 15px;
  background: #f5f7fa;
  border: 1px solid #dcdfe6;
  border-left: none;
  border-radius: 0 4px 4px 0;
  color: #909399;
}

.dialog-footer {
  padding: 20px;
  border-top: 1px solid #e4e7ed;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.footer {
  background-color: #fff;
  padding: 20px;
  text-align: center;
  border-top: 1px solid #e4e7ed;
}

.disclaimer {
  color: #606266;
  margin-bottom: 10px;
  font-size: 14px;
}

.links {
  font-size: 14px;
}

.links a {
  color: #409eff;
  text-decoration: none;
  transition: color 0.3s;
}

.links a:hover {
  color: #66b1ff;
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
