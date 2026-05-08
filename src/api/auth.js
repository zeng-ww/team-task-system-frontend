import request from '@/utils/request'

export function login(data) {
  return request({
    url: '/api/auth/login',
    method: 'post',
    data
  })
}

export function register(data) {
  return request({
    url: '/api/auth/register',
    method: 'post',
    data
  })
}

export function getUserInfo() {
  return request({
    url: '/api/users/me',
    method: 'get'
  })

  
}

// 获取指定用户信息：根据用户 id 查询
export function getUserById(id) {
  return request({
    url: `/api/users/${id}`,
    method: 'get'
  })
}
