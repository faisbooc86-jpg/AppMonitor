
import React from 'react'
import {
  render,
  screen,
  fireEvent,
  waitFor
} from '@testing-library/react'

import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach
} from 'vitest'

import Login from './Login'

describe('Login', () => {

  beforeEach(() => {
    localStorage.clear()
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  // Функция для заполнения формы
  const fillForm = (container) => {
    fireEvent.change(
      screen.getByRole('textbox'),
      { target: { value: 'testuser' } }
    )

    fireEvent.change(
      container.querySelector('input[type="password"]'),
      { target: { value: 'testpassword' } }
    )
  }

  // Тест 1. Отображение формы
  it('отображает форму авторизации', () => {
    render(<Login onLogin={vi.fn()} />)

    expect(
      screen.getByText('Логин')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Пароль')
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Войти' })
    ).toBeInTheDocument()
  })

  // Тест 2. Успешная авторизация
  it('успешно авторизует пользователя', async () => {
    const handleLogin = vi.fn()

    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        access_token: 'test-token',
        username: 'testuser'
      })
    })

    const { container } = render(
      <Login onLogin={handleLogin} />
    )

    fillForm(container)

    fireEvent.click(
      screen.getByRole('button', { name: 'Войти' })
    )

    await waitFor(() => {
      expect(handleLogin).toHaveBeenCalledWith(
        'testuser'
      )
    })

    expect(
      localStorage.getItem('token')
    ).toBe('test-token')

    expect(
      localStorage.getItem('username')
    ).toBe('testuser')

    expect(fetch).toHaveBeenCalledWith(
      '/api/auth/login',
      expect.objectContaining({
        method: 'POST',
        body: expect.any(FormData)
      })
    )

    const requestBody = fetch.mock.calls[0][1].body

    expect(requestBody.get('username')).toBe('testuser')
    expect(requestBody.get('password')).toBe('testpassword')
  })

  // Тест 3. Неправильный пароль
  it('показывает ошибку при неверных данных', async () => {
    const handleLogin = vi.fn()

    fetch.mockResolvedValue({
      ok: false,
      status: 401
    })

    const { container } = render(
      <Login onLogin={handleLogin} />
    )

    fillForm(container)

    fireEvent.click(
      screen.getByRole('button', { name: 'Войти' })
    )

    expect(
      await screen.findByText(
        'Неверный логин или пароль'
      )
    ).toBeInTheDocument()

    expect(handleLogin).not.toHaveBeenCalled()
  })

  // Тест 4. Ошибка соединения
  it('обрабатывает ошибку сети', async () => {
    const handleLogin = vi.fn()

    fetch.mockRejectedValue(
      new Error('Сеть недоступна')
    )

    const { container } = render(
      <Login onLogin={handleLogin} />
    )

    fillForm(container)

    fireEvent.click(
      screen.getByRole('button', { name: 'Войти' })
    )

    expect(
      await screen.findByText('Сеть недоступна')
    ).toBeInTheDocument()

    expect(handleLogin).not.toHaveBeenCalled()
  })

})
