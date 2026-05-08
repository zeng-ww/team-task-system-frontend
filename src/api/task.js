import request from '@/utils/request'

export function getTaskList(params) {
  return request({
    url: '/api/tasks',
    method: 'get',
    params
  })
}

export function createTask(data) {
  return request({
    url: '/api/tasks',
    method: 'post',
    data
  })
}

export function updateTaskStatus(id, data) {
  return request({
    url: `/api/tasks/${id}/status`,
    method: 'put',
    data
  })
}

export function assignTask(id, data) {
  return request({
    url: `/api/tasks/${id}/assign`,
    method: 'put',
    data
  })
}

export function deleteTask(taskId) {
  return request({
    url: `/api/tasks/${taskId}`,
    method: 'delete'
  })
}

export function updateTask(id, data) {
  return request({
    url: `/api/tasks/${id}`,
    method: 'put',
    data
  })
}