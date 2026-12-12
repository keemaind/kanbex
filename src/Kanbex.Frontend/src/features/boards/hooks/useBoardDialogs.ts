import { useState } from 'react'

import type { TaskCard } from '@/shared/types'

export interface BoardNotice {
  tone: 'success' | 'danger'
  text: string
}

/** Состояние диалогов и уведомлений рабочей области доски. */
export function useBoardDialogs() {
  const [editTaskId, setEditTaskId] = useState<string | null>(null)
  const [taskToDelete, setTaskToDelete] = useState<TaskCard | null>(null)
  const [createColumnId, setCreateColumnId] = useState<string | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [columnsOpen, setColumnsOpen] = useState(false)
  const [tagsOpen, setTagsOpen] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const [clearOpen, setClearOpen] = useState(false)
  const [notice, setNotice] = useState<BoardNotice | null>(null)

  return {
    editTaskId,
    setEditTaskId,
    taskToDelete,
    setTaskToDelete,
    createColumnId,
    setCreateColumnId,
    settingsOpen,
    setSettingsOpen,
    columnsOpen,
    setColumnsOpen,
    tagsOpen,
    setTagsOpen,
    resetOpen,
    setResetOpen,
    clearOpen,
    setClearOpen,
    notice,
    setNotice,
  }
}

export type UseBoardDialogsResult = ReturnType<typeof useBoardDialogs>
