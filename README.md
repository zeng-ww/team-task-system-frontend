# TeamTask 团队协作任务管理系统（前端）

基于 Vue 3 的前端项目，配合 Spring Boot 后端实现团队项目与任务管理。

## 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Vue 3 | ^3.5 | 前端框架（组合式 API） |
| Vite | ^8.0 | 构建工具 |
| Vue Router | ^5.0 | 路由管理 |
| Pinia | ^3.0 | 状态管理 |
| Axios | ^1.16 | HTTP 请求 |
| Element Plus | ^2.13 | UI 组件库 |
| JavaScript | ES6+ | 开发语言 |

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端运行在 `http://localhost:5173`，后端需运行在 `http://localhost:8080`。

## 项目结构

```
src
├── api/                  # API 接口层
│   ├── auth.js           # 用户认证（登录/注册/获取用户信息）
│   ├── project.js        # 项目管理（增删改查）
│   └── task.js           # 任务管理（增删改查/状态流转/指派）
├── assets/               # 静态资源
├── components/           # 公共组件
├── router/               # 路由配置
│   └── index.js          # 路由表 + 导航守卫
├── stores/               # Pinia 状态管理
│   └── user.js           # 用户信息 & token 管理
├── utils/                # 工具函数
│   └── request.js        # Axios 实例（拦截器/统一错误处理）
├── views/                # 页面
│   ├── Login.vue         # 登录页
│   ├── Register.vue      # 注册页
│   ├── ProjectList.vue   # 项目列表页
│   └── TaskList.vue      # 任务管理页
├── App.vue               # 根组件
└── main.js               # 入口文件
```

## 路由表

| 路径 | 页面 | 权限 |
|------|------|------|
| `/` | 重定向到 `/projects` | — |
| `/login` | 登录页 | 无限制 |
| `/register` | 注册页 | 无限制 |
| `/projects` | 项目列表 | 需登录 |
| `/projects/:projectId/tasks` | 任务管理 | 需登录 |

## 功能说明

### 用户模块
- 用户注册：用户名、密码、昵称、邮箱
- 用户登录：JWT token 认证，登录后 token 存入 localStorage
- 路由守卫：无 token 时自动跳转登录页
- 退出登录：清除 token 和用户信息

### 项目模块
- 项目列表：展示所有项目（序号、ID、名称、描述、创建时间）
- 创建项目：弹窗表单，仅需填写名称和描述
- 编辑项目：修改项目名称和描述
- 删除项目：二次确认后删除
- 点击项目可进入对应任务管理页

### 任务模块
- 任务列表：序号、ID、标题、描述、优先级、状态、截止时间、创建者、指派用户
- 筛选：按状态（待办/进行中/已完成）和优先级（低/中/高）筛选
- 创建任务：标题、描述、优先级、截止时间、指派用户ID
- 编辑任务：修改标题、描述、优先级、截止时间、指派用户ID
- 状态流转：待办 → 进行中 → 已完成
- 指派任务：修改任务指派用户
- 删除任务：二次确认后删除

### 统一规范
- 所有需要认证的请求自动携带 `Authorization: Bearer <token>`
- 后端返回 `code !== 200` 时自动弹出错误提示
- HTTP 401 时清除 token 并跳转登录页
- HTTP 403 时仅提示错误不跳转

## 后端 API 要求

后端需提供以下接口，统一响应格式：

```json
{
  "code": 200,
  "message": "success",
  "data": {}
}
```

| 方法 | 路径 | 说明 | 需认证 |
|------|------|------|--------|
| POST | `/api/auth/register` | 用户注册 | 否 |
| POST | `/api/auth/login` | 用户登录 | 否 |
| GET | `/api/users/me` | 获取当前用户信息 | 是 |
| GET | `/api/projects` | 获取项目列表 | 是 |
| POST | `/api/projects` | 创建项目 | 是 |
| PUT | `/api/projects/:id` | 修改项目 | 是 |
| DELETE | `/api/projects/:id` | 删除项目 | 是 |
| GET | `/api/tasks?projectId=&status=&priority=` | 查询任务列表 | 是 |
| POST | `/api/tasks` | 创建任务 | 是 |
| PUT | `/api/tasks/:id` | 修改任务 | 是 |
| PUT | `/api/tasks/:id/status` | 修改任务状态 | 是 |
| PUT | `/api/tasks/:id/assign` | 指派任务 | 是 |
| DELETE | `/api/tasks/:id` | 删除任务 | 是 |
