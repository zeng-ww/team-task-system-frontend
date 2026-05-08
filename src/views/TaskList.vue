<template>
  <div class="task-page">
    <div class="page-container">
      <div class="page-header">
        <div class="header-left">
          <el-button size="default" @click="router.push('/projects')" :icon="ArrowLeft" round>
            返回项目列表
          </el-button>
          <div class="header-title">
            <h1>任务管理</h1>
            <span class="header-count">共 {{ tasks.length }} 个任务</span>
          </div>
        </div>
      </div>

      <div class="page-toolbar">
        <div class="toolbar-filters">
          <el-select v-model="filterStatus" placeholder="按状态筛选" clearable @change="fetchTasks" size="large" style="width: 160px">
            <el-option label="待办" value="TODO" />
            <el-option label="进行中" value="DOING" />
            <el-option label="已完成" value="DONE" />
          </el-select>
          <el-select v-model="filterPriority" placeholder="按优先级筛选" clearable @change="fetchTasks" size="large" style="width: 160px">
            <el-option label="低优先级" value="LOW" />
            <el-option label="中优先级" value="MEDIUM" />
            <el-option label="高优先级" value="HIGH" />
          </el-select>
        </div>
        <el-button type="primary" size="large" @click="showCreateDialog = true">
          <el-icon style="margin-right: 6px"><Plus /></el-icon>创建任务
        </el-button>
      </div>

      <div class="table-card">
        <el-table :data="tasks" style="width: 100%" v-loading="loading" stripe>
          <el-table-column type="index" label="序号" width="65" align="center" />
          <el-table-column prop="id" label="ID" width="70" align="center" />
          <el-table-column prop="title" label="标题" min-width="170">
            <template #default="{ row }">
              <span class="task-title">{{ row.title }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="描述" min-width="220" show-overflow-tooltip />

          <el-table-column label="优先级" width="110" align="center">
            <template #default="{ row }">
              <el-tag :type="priorityType(row.priority)" effect="light" size="default">
                {{ priorityLabel(row.priority) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="状态" width="110" align="center">
            <template #default="{ row }">
              <el-tag :type="statusType(row.status)" effect="light" size="default">
                {{ statusLabel(row.status) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="deadline" label="截止时间" width="190" />
          <el-table-column prop="creatorId" label="创建者ID" width="100" align="center" />
          <el-table-column prop="assigneeId" label="指派用户ID" width="110" align="center" />

          <el-table-column label="操作" width="440" align="center">
            <template #default="{ row }">
              <el-dropdown @command="(status) => handleStatusChange(row, status)">
                <el-button type="primary" link>
                  <el-icon style="margin-right: 2px"><Switch /></el-icon>状态
                  <el-icon class="el-icon--right"><ArrowDown /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="TODO">待办</el-dropdown-item>
                    <el-dropdown-item command="DOING">进行中</el-dropdown-item>
                    <el-dropdown-item command="DONE">已完成</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>

              <el-divider direction="vertical" />

              <el-popover placement="top" :width="240" trigger="click" :show-after="200">
                <template #reference>
                  <el-tooltip content="选择指派人员ID" placement="top">
                    <el-button type="warning" link>
                      <el-icon style="margin-right: 2px"><User /></el-icon>指派
                    </el-button>
                  </el-tooltip>
                </template>
                <div class="assign-popover">
                  <p class="assign-hint">选择指派人员ID</p>
                  <div class="assign-box">
                    <el-input-number v-model="row._assigneeId" :min="1" placeholder="用户ID" size="small" style="width: 140px" />
                    <el-button type="primary" size="small" @click="handleAssign(row)">确定</el-button>
                  </div>
                </div>
              </el-popover>

              <el-divider direction="vertical" />

              <el-button type="success" link @click="openEditDialog(row)">
                <el-icon style="margin-right: 2px"><Edit /></el-icon>编辑
              </el-button>

              <el-divider direction="vertical" />

              <el-button type="danger" link @click="handleDelete(row)">
                <el-icon style="margin-right: 2px"><Delete /></el-icon>删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- 创建任务弹窗 -->
    <el-dialog v-model="showCreateDialog" title="创建任务" width="580px" @closed="resetCreateForm" destroy-on-close>
      <el-form ref="createFormRef" :model="createForm" :rules="createRules" label-width="100px" size="large">
        <el-form-item label="任务标题" prop="title">
          <el-input v-model="createForm.title" placeholder="请输入任务标题" clearable />
        </el-form-item>
        <el-form-item label="任务描述" prop="description">
          <el-input v-model="createForm.description" type="textarea" :rows="3" placeholder="请输入任务描述" clearable />
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-select v-model="createForm.priority" placeholder="请选择优先级" style="width: 100%">
            <el-option label="低" value="LOW" />
            <el-option label="中" value="MEDIUM" />
            <el-option label="高" value="HIGH" />
          </el-select>
        </el-form-item>
        <el-form-item label="截止时间" prop="deadline">
          <el-date-picker v-model="createForm.deadline" type="datetime" placeholder="请选择截止时间"
            format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%" />
        </el-form-item>
        <el-form-item label="指派用户ID" prop="assigneeId">
          <el-input-number v-model="createForm.assigneeId" :min="1" placeholder="请输入指派用户ID" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="large" @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" size="large" :loading="creating" @click="handleCreate">确定创建</el-button>
      </template>
    </el-dialog>

    <!-- 修改任务弹窗 -->
    <el-dialog v-model="showEditDialog" title="修改任务" width="580px" @closed="resetEditForm" destroy-on-close>
      <el-form ref="editFormRef" :model="editForm" :rules="editRules" label-width="100px" size="large">
        <el-form-item label="任务标题" prop="title">
          <el-input v-model="editForm.title" placeholder="请输入任务标题" clearable />
        </el-form-item>
        <el-form-item label="任务描述" prop="description">
          <el-input v-model="editForm.description" type="textarea" :rows="3" placeholder="请输入任务描述" clearable />
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-select v-model="editForm.priority" placeholder="请选择优先级" style="width: 100%">
            <el-option label="低" value="LOW" />
            <el-option label="中" value="MEDIUM" />
            <el-option label="高" value="HIGH" />
          </el-select>
        </el-form-item>
        <el-form-item label="截止时间" prop="deadline">
          <el-date-picker v-model="editForm.deadline" type="datetime" placeholder="请选择截止时间"
            format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%" />
        </el-form-item>
        <el-form-item label="指派用户ID" prop="assigneeId">
          <el-input-number v-model="editForm.assigneeId" :min="1" placeholder="请输入指派用户ID" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="large" @click="showEditDialog = false">取消</el-button>
        <el-button type="primary" size="large" :loading="editing" @click="handleEdit">保存修改</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, ArrowDown, Plus, Edit, Switch, User, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getTaskList, createTask, updateTask, updateTaskStatus, assignTask, deleteTask } from '@/api/task'

const route = useRoute()
const router = useRouter()

const projectId = Number(route.params.projectId)

const tasks = ref([])
const loading = ref(false)

const filterStatus = ref('')
const filterPriority = ref('')

const showCreateDialog = ref(false)
const creating = ref(false)
const createFormRef = ref(null)

const createForm = reactive({
  title: '',
  description: '',
  priority: '',
  deadline: '',
  assigneeId: null
})

const createRules = {
  title: [{ required: true, message: '请输入任务标题', trigger: 'blur' }],
  description: [{ required: true, message: '请输入任务描述', trigger: 'blur' }],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }],
  deadline: [{ required: true, message: '请选择截止时间', trigger: 'change' }],
  assigneeId: [{ required: true, message: '请输入指派用户ID', trigger: 'blur' }]
}

const showEditDialog = ref(false)
const editing = ref(false)
const editFormRef = ref(null)

const editForm = reactive({
  id: null,
  title: '',
  description: '',
  priority: '',
  deadline: '',
  assigneeId: null
})

const editRules = {
  title: [{ required: true, message: '请输入任务标题', trigger: 'blur' }],
  description: [{ required: true, message: '请输入任务描述', trigger: 'blur' }],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }],
  deadline: [{ required: true, message: '请选择截止时间', trigger: 'change' }],
  assigneeId: [{ required: true, message: '请输入指派用户ID', trigger: 'blur' }]
}

function priorityType(priority) {
  const map = { HIGH: 'danger', MEDIUM: 'warning', LOW: 'info' }
  return map[priority] || 'info'
}

function priorityLabel(priority) {
  const map = { HIGH: '高', MEDIUM: '中', LOW: '低' }
  return map[priority] || priority
}

function statusType(status) {
  const map = { TODO: 'info', DOING: 'warning', DONE: 'success' }
  return map[status] || 'info'
}

function statusLabel(status) {
  const map = { TODO: '待办', DOING: '进行中', DONE: '已完成' }
  return map[status] || status
}

async function fetchTasks() {
  if (!projectId) {
    ElMessage.error('项目ID不存在')
    return
  }

  loading.value = true
  try {
    const params = { projectId }
    if (filterStatus.value) params.status = filterStatus.value
    if (filterPriority.value) params.priority = filterPriority.value

    const res = await getTaskList(params)
    tasks.value = (res.data || []).sort((a, b) => a.id - b.id).map((task) => ({
      ...task,
      _assigneeId: task.assigneeId
    }))
  } catch {
    tasks.value = []
  } finally {
    loading.value = false
  }
}

async function handleCreate() {
  const valid = await createFormRef.value.validate().catch(() => false)
  if (!valid) return

  creating.value = true
  try {
    await createTask({
      projectId,
      title: createForm.title,
      description: createForm.description,
      priority: createForm.priority,
      deadline: createForm.deadline,
      assigneeId: createForm.assigneeId
    })
    ElMessage.success('任务创建成功')
    showCreateDialog.value = false
    await fetchTasks()
  } catch {
    // 错误已在拦截器中处理
  } finally {
    creating.value = false
  }
}

function resetCreateForm() {
  createFormRef.value?.resetFields()
  createForm.title = ''
  createForm.description = ''
  createForm.priority = ''
  createForm.deadline = ''
  createForm.assigneeId = null
}

function openEditDialog(row) {
  editForm.id = row.id
  editForm.title = row.title
  editForm.description = row.description
  editForm.priority = row.priority
  editForm.deadline = formatDateTime(row.deadline)
  editForm.assigneeId = row.assigneeId
  showEditDialog.value = true
}

async function handleEdit() {
  const valid = await editFormRef.value.validate().catch(() => false)
  if (!valid) return

  editing.value = true
  try {
    await updateTask(editForm.id, {
      title: editForm.title,
      description: editForm.description,
      priority: editForm.priority,
      deadline: editForm.deadline,
      assigneeId: editForm.assigneeId
    })
    ElMessage.success('任务修改成功')
    showEditDialog.value = false
    await fetchTasks()
  } catch {
    // 错误已在拦截器中处理
  } finally {
    editing.value = false
  }
}

function resetEditForm() {
  editFormRef.value?.resetFields()
  editForm.id = null
  editForm.title = ''
  editForm.description = ''
  editForm.priority = ''
  editForm.deadline = ''
  editForm.assigneeId = null
}

async function handleStatusChange(row, status) {
  if (row.status === status) {
    ElMessage.info('当前已经是该状态')
    return
  }
  try {
    await updateTaskStatus(row.id, { status })
    ElMessage.success('状态修改成功')
    await fetchTasks()
  } catch {
    // 错误已在拦截器中处理
  }
}

async function handleAssign(row) {
  if (!row._assigneeId) {
    ElMessage.warning('请输入用户ID')
    return
  }
  try {
    await assignTask(row.id, { assigneeId: row._assigneeId })
    ElMessage.success('指派成功')
    await fetchTasks()
  } catch {
    // 错误已在拦截器中处理
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确定要删除任务「${row.title}」吗？`, '删除确认', {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning'
    })
  } catch {
    return
  }
  try {
    await deleteTask(row.id)
    ElMessage.success('任务删除成功')
    await fetchTasks()
  } catch {
    // 错误已在拦截器中处理
  }
}

function formatDateTime(value) {
  if (!value) return ''
  if (typeof value === 'string') {
    return value.replace('T', ' ').substring(0, 19)
  }
  return value
}

onMounted(() => {
  fetchTasks()
})
</script>

<style scoped>
.task-page {
  min-height: 100vh;
  background: #f0f2f5;
  padding: 0;
  font-size: 15px;
}

.page-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 32px 24px;
}

.page-header {
  margin-bottom: 28px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.header-title h1 {
  font-size: 28px;
  font-weight: 700;
  color: #1d2129;
  margin: 0 0 4px;
}

.header-count {
  font-size: 14px;
  color: #86909c;
}

.page-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 12px;
}

.toolbar-filters {
  display: flex;
  gap: 12px;
}

.table-card {
  background: #fff;
  border-radius: 12px;
  padding: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
}

.task-title {
  font-weight: 600;
  color: #1d2129;
}

.assign-popover {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.assign-hint {
  font-size: 13px;
  color: #86909c;
  margin: 0;
}

.assign-box {
  display: flex;
  align-items: center;
  gap: 8px;
}

:deep(.el-table) {
  border-radius: 12px;
  overflow: hidden;
  font-size: 15px;
}

:deep(.el-table th.el-table__cell) {
  background: #fafbfc;
  color: #4e5969;
  font-weight: 600;
  font-size: 14px;
  height: 52px;
}

:deep(.el-table td.el-table__cell) {
  height: 60px;
  font-size: 15px;
}

:deep(.el-table--striped .el-table__body tr.el-table__row--striped td.el-table__cell) {
  background: #fafbfc;
}

:deep(.el-button--link) {
  font-size: 14px;
}
</style>
