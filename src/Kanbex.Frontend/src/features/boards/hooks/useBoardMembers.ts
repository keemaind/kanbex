import { useCallback, useEffect, useState } from 'react'

import { fetchBoardMembers } from '@/shared/api'
import type { BoardMember } from '@/shared/types'

const boardIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Проверяет, что строка — GUID доски; формат в URL валидирует клиент. */
export function isValidBoardId(value: string): boolean {
  return boardIdPattern.test(value)
}

export interface UseBoardMembersResult {
  members: BoardMember[]
  /** (Пере)загружает участников: вызывается при монтировании и после
   *  закрытия настроек, где участники добавляются в собственном состоянии. */
  refreshMembers: () => (() => void) | undefined
}

export function useBoardMembers(boardId: string): UseBoardMembersResult {
  const [members, setMembers] = useState<BoardMember[]>([])

  const refreshMembers = useCallback(() => {
    if (!isValidBoardId(boardId)) return undefined

    let active = true

    fetchBoardMembers(boardId)
      .then((list) => {
        if (active) setMembers(list)
      })
      .catch(() => {
        // Без участников достаточно пустого списка исполнителя.
        if (active) setMembers([])
      })

    return () => {
      active = false
    }
  }, [boardId])

  useEffect(() => refreshMembers(), [refreshMembers])

  return { members, refreshMembers }
}
