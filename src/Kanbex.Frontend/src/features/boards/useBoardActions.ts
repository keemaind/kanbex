import { useCallback } from 'react'

import type { BoardColumn, Tag } from '@/shared/types'

import type { NewTaskInput } from './boardLogic.js'
import type { BoardDetailsValues } from './BoardSettingsDialog.js'
import type { TaskEditValues } from './TaskEditDialog.js'
import type { UseBoardResult } from './useBoard.js'
import type { UseBoardDialogsResult } from './useBoardDialogs.js'

export interface UseBoardActionsResult {
  moveTask: (taskId: string, targetColumnId: string) => void
  createTask: (input: NewTaskInput) => void
  editTask: (values: TaskEditValues) => void
  confirmDeleteTask: () => void
  confirmClearTasks: () => void
  confirmReset: () => void
  reloadLatest: () => void
  overwriteLatest: () => void
  saveSettings: (values: BoardDetailsValues) => void
  changeVisibility: (isPublic: boolean) => Promise<void>
  applyColumns: (columns: BoardColumn[]) => void
  closeSettings: () => void
  tagUpdated: (tag: Tag) => void
  tagDeleted: (tagId: string) => void
}

/**
 * Оркестрация действий доски: операции useBoard плюс состояние диалогов
 * и тексты уведомлений. Страница только рендерит и вызывает обработчики.
 */
export function useBoardActions(
  board: UseBoardResult,
  dialogs: UseBoardDialogsResult,
  refreshMembers: () => void,
): UseBoardActionsResult {
  const {
    board: current,
    moveTask,
    addTask,
    updateTask,
    deleteTask,
    clearTasks,
    updateBoard,
    replaceColumns,
    setVisibility,
    updateTaskMeta,
    reset,
    reload,
    overwrite,
  } = board
  const {
    editTaskId,
    setEditTaskId,
    taskToDelete,
    setTaskToDelete,
    createColumnId,
    setCreateColumnId,
    setSettingsOpen,
    setColumnsOpen,
    setResetOpen,
    setClearOpen,
    setNotice,
  } = dialogs

  const handleMoveTask = useCallback((taskId: string, targetColumnId: string) => {
    setNotice(null)
    moveTask(taskId, targetColumnId)
  }, [moveTask, setNotice])

  const createTask = useCallback((input: NewTaskInput) => {
    if (!createColumnId) return

    const result = addTask(createColumnId, input)

    setCreateColumnId(null)
    if (!result) return

    if (result.rejection === 'wip-limit') {
      setNotice({ tone: 'danger', text: 'Задача не добавлена: в колонке достигнут WIP-лимит.' })

      return
    }

    if (!result.task) {
      setNotice({ tone: 'danger', text: 'Задача не добавлена: проверьте название и выбранную колонку.' })

      return
    }

    setNotice({ tone: 'success', text: `Задача «${result.task.title}» добавлена.` })
  }, [addTask, createColumnId, setCreateColumnId, setNotice])

  const editTask = useCallback((values: TaskEditValues) => {
    if (!current || !editTaskId) return

    const editingTask = current.columns.flatMap((column) => column.tasks).find((task) => task.id === editTaskId)

    if (!editingTask) return

    updateTask(editingTask.id, values)
    setEditTaskId(null)
    setNotice({ tone: 'success', text: 'Карточка обновлена.' })
  }, [current, editTaskId, updateTask, setEditTaskId, setNotice])

  const confirmDeleteTask = useCallback(() => {
    if (!taskToDelete) return

    deleteTask(taskToDelete.id)
    setTaskToDelete(null)
    setNotice({ tone: 'success', text: 'Карточка удалена.' })
  }, [deleteTask, taskToDelete, setTaskToDelete, setNotice])

  const confirmClearTasks = useCallback(() => {
    setClearOpen(false)
    const cleared = clearTasks()

    setNotice({ tone: 'success', text: `Удалено карточек: ${cleared}.` })
  }, [clearTasks, setClearOpen, setNotice])

  const confirmReset = useCallback(() => {
    setResetOpen(false)
    void reset()
      .then(() => setNotice({ tone: 'success', text: 'Доска восстановлена в начальном состоянии.' }))
      .catch((cause: unknown) => {
        setNotice({ tone: 'danger', text: cause instanceof Error ? cause.message : 'Не удалось сбросить доску.' })
      })
  }, [reset, setResetOpen, setNotice])

  const reloadLatest = useCallback(() => {
    void reload()
      .then(() => setNotice({ tone: 'success', text: 'Загружена актуальная версия доски.' }))
      .catch((cause: unknown) => {
        setNotice({ tone: 'danger', text: cause instanceof Error ? cause.message : 'Не удалось загрузить доску.' })
      })
  }, [reload, setNotice])

  const overwriteLatest = useCallback(() => {
    void overwrite()
      .then(() => setNotice({ tone: 'success', text: 'Изменения сохранены поверх актуальной версии.' }))
      .catch((cause: unknown) => {
        setNotice({ tone: 'danger', text: cause instanceof Error ? cause.message : 'Не удалось сохранить доску.' })
      })
  }, [overwrite, setNotice])

  const saveSettings = useCallback((values: BoardDetailsValues) => {
    updateBoard(values)
    setSettingsOpen(false)
    setNotice({ tone: 'success', text: 'Настройки доски обновлены.' })
  }, [updateBoard, setSettingsOpen, setNotice])

  const changeVisibility = useCallback(async (isPublic: boolean) => {
    await setVisibility(isPublic)
    setNotice({
      tone: 'success',
      text: isPublic ? 'Доска опубликована.' : 'Публичный доступ отключён.',
    })
  }, [setVisibility, setNotice])

  const applyColumns = useCallback((columns: BoardColumn[]) => {
    replaceColumns(columns)
    setColumnsOpen(false)
    setNotice({ tone: 'success', text: 'Колонки обновлены.' })
  }, [replaceColumns, setColumnsOpen, setNotice])

  const closeSettings = useCallback(() => {
    setSettingsOpen(false)
    refreshMembers()
  }, [setSettingsOpen, refreshMembers])

  /** Переименование или смена цвета тега: обновляем его на всех карточках. */
  const tagUpdated = useCallback((tag: Tag) => {
    if (!current) return

    current.columns
      .flatMap((column) => column.tasks)
      .forEach((task) => {
        if (task.tags?.some((item) => item.id === tag.id)) {
          updateTaskMeta(task.id, {
            tags: task.tags.map((item) => (item.id === tag.id ? tag : item)),
          })
        }
      })
  }, [current, updateTaskMeta])

  /** Удаление тега: снимаем его со всех карточек локально. */
  const tagDeleted = useCallback((tagId: string) => {
    if (!current) return

    current.columns
      .flatMap((column) => column.tasks)
      .forEach((task) => {
        if (task.tags?.some((item) => item.id === tagId)) {
          updateTaskMeta(task.id, { tags: task.tags.filter((item) => item.id !== tagId) })
        }
      })
  }, [current, updateTaskMeta])

  return {
    moveTask: handleMoveTask,
    createTask,
    editTask,
    confirmDeleteTask,
    confirmClearTasks,
    confirmReset,
    reloadLatest,
    overwriteLatest,
    saveSettings,
    changeVisibility,
    applyColumns,
    closeSettings,
    tagUpdated,
    tagDeleted,
  }
}
