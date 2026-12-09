
import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import MonitorCard from './MonitorCard'

// Тестовые данные сервера
const testMonitor = {
  id: 1,
  name: 'Тестовый сервер',
  url: 'https://example.com',
  method: 'GET',
  is_enabled: true,
  is_up: true,
  last_status_code: 200,
  status_code: 200,
  response_time_ms: 150,
  check_interval_seconds: 60,
  last_checked_at: null
}

describe('MonitorCard', () => {

  // Тест 1. Проверяем отображение сервера
  it('отображает название и статус сервера', () => {
    render(
      <MonitorCard
        monitor={testMonitor}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onTriggerCheck={vi.fn()}
      />
    )

    expect(
      screen.getByText('Тестовый сервер')
    ).toBeInTheDocument()

    expect(
      screen.getByText(/online/i)
    ).toBeInTheDocument()
  })

  // Тест 2. Проверяем кнопку
  it('вызывает проверку при нажатии кнопки', () => {
    const handleCheck = vi.fn()

    render(
      <MonitorCard
        monitor={testMonitor}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onTriggerCheck={handleCheck}
      />
    )

    fireEvent.click(
      screen.getByRole('button', { name: /проверить/i })
    )

    expect(handleCheck).toHaveBeenCalledOnce()
  })

  // Тест 3. Недоступный сервер
  it('показывает Offline, если сервер недоступен', () => {
    const offlineMonitor = {
      ...testMonitor,
      is_up: false
    }

    render(
      <MonitorCard
        monitor={offlineMonitor}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onTriggerCheck={vi.fn()}
      />
    )

    expect(
      screen.getByText(/offline/i)
    ).toBeInTheDocument()
  })


  // Тест 4. Отключённый монитор
  it('показывает статус Отключен', () => {
    const disabledMonitor = {
      ...testMonitor,
      is_enabled: false
    }

    render(
      <MonitorCard
        monitor={disabledMonitor}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onTriggerCheck={vi.fn()}
      />
    )

    expect(
      screen.getByText(/отключен/i)
    ).toBeInTheDocument()
  })


  // Тест 5. Кнопки редактирования и удаления
  it('вызывает обработчики управления монитором', () => {
    const handleEdit = vi.fn()
    const handleDelete = vi.fn()

    render(
      <MonitorCard
        monitor={testMonitor}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onTriggerCheck={vi.fn()}
      />
    )

    fireEvent.click(
      screen.getByRole('button', { name: /изменить/i })
    )

    fireEvent.click(
      screen.getByRole('button', { name: /удалить/i })
    )

    expect(handleEdit).toHaveBeenCalledTimes(1)
    expect(handleDelete).toHaveBeenCalledTimes(1)
  })

})
