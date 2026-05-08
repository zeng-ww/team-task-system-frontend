<template>
  <div class="project-page">
    <div class="page-container">
      <div class="page-header">
        <div class="header-info">
          <h1>项目管理</h1>
          <span class="header-count">共 {{ projects.length }} 个项目</span>
        </div>
        <div class="header-right">
          <div class="user-badge" v-if="userStore.user">
            <el-avatar :size="32" icon="UserFilled" />
            <span class="user-name">{{ userStore.user?.nickname || userStore.user?.username }}</span>
          </div>
          <el-button type="danger" plain size="default" @click="handleLogout">退出登录</el-button>
        </div>
      </div>

      <div class="page-toolbar">
        <el-button type="primary" size="large" @click="showCreateDialog = true">
          <el-icon style="margin-right: 6px"><Plus /></el-icon>创建项目
        </el-button>
      </div>

      <div class="table-card">
        <el-table :data="projects" style="width: 100%" v-loading="loading" stripe>
          <el-table-column type="index" label="序号" width="65" align="center" />
          <el-table-column prop="id" label="ID" width="80" align="center" />
          <el-table-column prop="name" label="项目名称" min-width="200">
            <template #default="{ row }">
              <span class="project-name">{{ row.name }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="项目描述" min-width="300" show-overflow-tooltip />
          <el-table-column prop="createTime" label="创建时间" width="190" />
          <el-table-column label="操作" width="360" align="center">
            <template #default="{ row }">
              <el-button type="primary" link @click="goToTasks(row)">
                <el-icon style="margin-right: 2px"><View /></el-icon>查看任务
              </el-button>

              <el-divider direction="vertical" />

              <el-button type="success" link @click="openEditDialog(row)">
                <el-icon style="margin-right: 2px"><Edit /></el-icon>编辑
              </el-button>

              <el-divider direction="vertical" />
              <el-button type="danger" link @click="handleDeleteProject(row)">
                <el-icon style="margin-right: 2px"><Delete /></el-icon>删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- 创建项目弹窗 -->
    <el-dialog v-model="showCreateDialog" title="创建项目" width="520px" @closed="resetCreateForm" destroy-on-close>
      <el-form ref="createFormRef" :model="createForm" :rules="createRules" label-width="90px" size="large">
        <el-form-item label="项目名称" prop="name">
          <el-input v-model="createForm.name" placeholder="请输入项目名称" clearable />
        </el-form-item>
        <el-form-item label="项目描述" prop="description">
          <el-input v-model="createForm.description" type="textarea" :rows="4" placeholder="请输入项目描述" clearable />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="large" @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" size="large" :loading="creating" @click="handleCreate">确定创建</el-button>
      </template>
    </el-dialog>

    <!-- 修改项目弹窗 -->
    <el-dialog v-model="showEditDialog" title="修改项目" width="520px" @closed="editFormRef?.resetFields()" destroy-on-close>
      <el-form ref="editFormRef" :model="editForm" :rules="editRules" label-width="90px" size="large">
        <el-form-item label="项目名称" prop="name">
          <el-input v-model="editForm.name" placeholder="请输入项目名称" clearable />
        </el-form-item>
        <el-form-item label="项目描述" prop="description">
          <el-input v-model="editForm.description" type="textarea" :rows="4" placeholder="请输入项目描述" clearable />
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
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, View, Edit, Delete } from '@element-plus/icons-vue'
import { getProjectList, createProject, deleteProject, updateProject } from '@/api/project'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

const projects = ref([])
const loading = ref(false)
const showCreateDialog = ref(false)
const creating = ref(false)

const createFormRef = ref(null)
const createForm = reactive({ name: '', description: '' })

const createRules = {
  name: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  description: [{ required: true, message: '请输入项目描述', trigger: 'blur' }]
}

async function fetchProjects() {
  loading.value = true
  try {
    const res = await getProjectList()
    projects.value = (res.data || []).sort((a, b) => a.id - b.id)
  } catch (error) {
    projects.value = []
    ElMessage.error(error.message || '获取项目列表失败')
  } finally {
    loading.value = false
  }
}

async function handleCreate() {
  const valid = await createFormRef.value.validate().catch(() => false)
  if (!valid) return

  creating.value = true
  try {
    await createProject({ name: createForm.name, description: createForm.description })
    ElMessage.success('项目创建成功')
    showCreateDialog.value = false
    await fetchProjects()
  } catch {
    // 错误已在拦截器中处理
  } finally {
    creating.value = false
  }
}

async function handleDeleteProject(project) {
  try {
    await ElMessageBox.confirm(`确定删除项目「${project.name}」吗？`, '删除确认', {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning'
    })
  } catch {
    return
  }
  try {
    await deleteProject(project.id)
    ElMessage.success('项目删除成功')
    await fetchProjects()
  } catch {
    // 错误已在拦截器中处理
  }
}

function resetCreateForm() {
  createFormRef.value?.resetFields()
}

const showEditDialog = ref(false)
const editing = ref(false)
const editFormRef = ref(null)
const editForm = reactive({ id: null, name: '', description: '' })
const editRules = {
  name: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  description: [{ required: true, message: '请输入项目描述', trigger: 'blur' }]
}

function openEditDialog(row) {
  editForm.id = row.id
  editForm.name = row.name
  editForm.description = row.description
  showEditDialog.value = true
}

async function handleEdit() {
  const valid = await editFormRef.value.validate().catch(() => false)
  if (!valid) return

  editing.value = true
  try {
    await updateProject(editForm.id, { name: editForm.name, description: editForm.description })
    ElMessage.success('项目修改成功')
    showEditDialog.value = false
    await fetchProjects()
  } catch {
    // 错误已在拦截器中处理
  } finally {
    editing.value = false
  }
}

function goToTasks(row) {
  router.push(`/projects/${row.id}/tasks`)
}

async function handleLogout() {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '退出确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
  } catch {
    return
  }
  userStore.logout()
  ElMessage.success('已退出登录')
  router.push('/login')
}

onMounted(async () => {
  await userStore.fetchUserInfo()
  await fetchProjects()
})
</script>

<style scoped>
.project-page {
  min-height: 100vh;
  background: #f0f2f5;
  padding: 0;
  font-size: 15px;
}

.page-container {
  max-width: 1300px;
  margin: 0 auto;
  padding: 32px 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28px;
}

.header-info h1 {
  font-size: 28px;
  font-weight: 700;
  color: #1d2129;
  margin: 0 0 6px;
}

.header-count {
  font-size: 15px;
  color: #86909c;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-badge {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 16px 6px 6px;
  background: #fff;
  border-radius: 40px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.user-name {
  font-size: 15px;
  font-weight: 500;
  color: #1d2129;
}

.page-toolbar {
  margin-bottom: 20px;
}

.table-card {
  background: #fff;
  border-radius: 12px;
  padding: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
}

.project-name {
  font-weight: 600;
  color: #1d2129;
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
