import request from '@/utils/request'

export function createProject(data) {
  return request({
    url: '/api/projects',
    method: 'post',
    data
  })
}

export function getProjectList() {
  return request({
    url: '/api/projects',
    method: 'get'
  })
}

export function deleteProject(projectId) {
  return request({
    url: `/api/projects/${projectId}`,
    method: 'delete'
  })
}

export function updateProject(id, data) {
  return request({
    url: `/api/projects/${id}`,
    method: 'put',
    data
  })
}