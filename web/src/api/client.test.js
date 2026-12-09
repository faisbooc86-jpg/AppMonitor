
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach
} from 'vitest'

import axios from 'axios'

import api, {
  login,
  changePassword,
  getMe,
  getMonitors,
  getMonitor,
  createMonitor,
  updateMonitor,
  deleteMonitor,
  triggerCheck,
  getMonitorStats,
  getChecks,
  getLatestCheck,
  getAlerts
} from './client'

// Подменяем Axios, чтобы не отправлять настоящие запросы
vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      delete: vi.fn(),

      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() }
      }
    }))
  }
}))

// Получаем настройки и обработчики Axios
const clientConfig = axios.create.mock.calls[0][0]

const requestInterceptor =
  api.interceptors.request.use.mock.calls[0][0]

const responseErrorInterceptor =
  api.interceptors.response.use.mock.calls[0][1]

describe('API Client', () => {

  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  // Тест 1. Настройки подключения
  it('правильно настраивает Axios', () => {
    expect(clientConfig).toMatchObject({
      baseURL: '/api',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    })
  })

  // Тест 2. Передача JWT-токена
  it('добавляет токен авторизации в запрос', () => {
    localStorage.setItem('token', 'test-token')

    const config = requestInterceptor({
      headers: {}
    })

    expect(config.headers.Authorization)
      .toBe('Bearer test-token')

    localStorage.removeItem('token')

    const configWithoutToken = requestInterceptor({
      headers: {}
    })

    expect(configWithoutToken.headers.Authorization)
      .toBeUndefined()
  })

  // Тест 3. Авторизация пользователя
  it('правильно формирует запрос авторизации', async () => {
    await login('admin', 'testpassword')

    expect(api.post).toHaveBeenCalledWith(
      '/auth/login',
      expect.any(FormData),
      expect.objectContaining({
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
    )

    const formData = api.post.mock.calls[0][1]

    expect(formData.get('username')).toBe('admin')
    expect(formData.get('password')).toBe('testpassword')
  })

  // Тест 4. Получение мониторов
  it('формирует запросы получения мониторов', () => {
    getMonitors()
    getMonitor(7)
    getMonitorStats()

    expect(api.get).toHaveBeenCalledWith(
      '/monitors/'
    )

    expect(api.get).toHaveBeenCalledWith(
      '/monitors/7'
    )

    expect(api.get).toHaveBeenCalledWith(
      '/monitors/stats'
    )
  })

  // Тест 5. Создание, изменение и удаление
  it('использует правильные методы управления', () => {
    const data = {
      name: 'Тестовый сервер',
      url: 'https://example.com',
      method: 'GET'
    }

    createMonitor(data)
    updateMonitor(7, data)
    deleteMonitor(7)

    expect(api.post).toHaveBeenCalledWith(
      '/monitors/',
      data
    )

    expect(api.put).toHaveBeenCalledWith(
      '/monitors/7',
      data
    )

    expect(api.delete).toHaveBeenCalledWith(
      '/monitors/7'
    )
  })

  // Тест 6. Ручная проверка
  it('отправляет запрос ручной проверки', () => {
    triggerCheck(7)

    expect(api.post).toHaveBeenCalledWith(
      '/monitors/7/check'
    )
  })

  // Тест 7. Другие API-запросы
  it('правильно вызывает остальные endpoints', () => {
    getMe()
    getChecks({ limit: 10 })
    getLatestCheck(7)
    getAlerts({ status: 'critical' })
    changePassword('old-pass', 'new-pass')

    expect(api.get).toHaveBeenCalledWith(
      '/auth/me'
    )

    expect(api.get).toHaveBeenCalledWith(
      '/checks/',
      { params: { limit: 10 } }
    )

    expect(api.get).toHaveBeenCalledWith(
      '/checks/monitor/7/latest'
    )

    expect(api.get).toHaveBeenCalledWith(
      '/alerts/',
      { params: { status: 'critical' } }
    )

    expect(api.post).toHaveBeenCalledWith(
      '/auth/change-password',
      {
        old_password: 'old-pass',
        new_password: 'new-pass'
      }
    )
  })

  // Тест 8. Ошибка авторизации 401
  it('очищает данные при ошибке 401', async () => {
    localStorage.setItem('token', 'expired-token')
    localStorage.setItem('username', 'admin')

    // jsdom не выполняет настоящую перезагрузку
    vi.spyOn(console, 'error')
      .mockImplementation(() => {})

    const error = {
      response: { status: 401 }
    }

    await expect(
      responseErrorInterceptor(error)
    ).rejects.toBe(error)

    expect(localStorage.getItem('token')).toBeNull()
    expect(localStorage.getItem('username')).toBeNull()
  })

  // Тест 9. Ошибка доступа 403
  it('не удаляет токен при ошибке 403', async () => {
    localStorage.setItem('token', 'valid-token')

    const error = {
      response: { status: 403 }
    }

    await expect(
      responseErrorInterceptor(error)
    ).rejects.toBe(error)

    expect(localStorage.getItem('token'))
      .toBe('valid-token')
  })

})
