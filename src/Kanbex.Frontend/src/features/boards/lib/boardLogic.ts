import type { Board, BoardColumn, TaskCard, TaskPriority, WipState } from '@/shared/types'

/** Поля новой задачи, которые заполняет пользователь в диалоге. */
export interface NewTaskInput {
  title: string
  description?: string
  priority?: TaskPriority
  /** Исполнитель — участник доски; `null` — не назначен. */
  assigneeId?: string | null
  /** Имя исполнителя для мгновенного показа на карточке; сервер пересчитает при сохранении. */
  assigneeName?: string | null
  /** Дедлайн в формате `YYYY-MM-DD`. */
  dueDate?: string | null
  /** Оценка 0–1000. */
  estimate?: number | null
}

/** Причина, по которой карточку не удалось добавить в колонку. */
export type AddTaskRejection = 'invalid-title' | 'not-found' | 'wip-limit'

/**
 * Результат добавления: успех возвращает созданную карточку и обновлённую
 * доску, отказ — только причину. При отказе доска остаётся прежней.
 */
export type AddTaskResult =
  | { task: TaskCard; board: Board }
  | { task: null; rejection: AddTaskRejection }

/** Прогресс доски: доля карточек, дошедших до финального этапа. */
export interface BoardProgress {
  /** Карточек в последней колонке — этапе «Готово». */
  completed: number
  /** Всего карточек на доске. */
  total: number
  /** Процент завершённых, округлённый до целого. */
  percent: number
}

/** Причина отклонённого перемещения карточки. */
export type MoveTaskRejection = 'wip-limit' | 'same-position' | 'not-found'

/**
 * Результат перемещения: успех возвращает обновлённую доску, отказ — причину
 * и целевую колонку. При отказе доска остаётся прежней.
 */
export type MoveTaskResult =
  | { moved: true; board: Board; targetColumnId: string }
  | { moved: false; rejection: MoveTaskRejection; targetColumnId: string }

/** Результат удаления: успех возвращает доску без карточки, отказ — только факт. */
export type DeleteTaskResult =
  | { deleted: true; board: Board }
  | { deleted: false }

export interface ClearTasksResult {
  board: Board
  /** Сколько карточек было удалено. */
  cleared: number
}

function compareColumns(left: BoardColumn, right: BoardColumn): number {
  return left.order - right.order
}

/** Последняя колонка потока — этап «Готово». */
function getLastColumn(columns: BoardColumn[]): BoardColumn | undefined {
  return columns.reduce<BoardColumn | undefined>(
    (last, column) => (!last || column.order >= last.order ? column : last),
    undefined,
  )
}

/** Пересчитывает порядок карточек в колонке: 0, 1, 2, … */
function reindex(tasks: TaskCard[]): TaskCard[] {
  return tasks.map((task, order) => ({ ...task, order }))
}

/** Находит карточку и колонку, в которой она лежит. */
function findTask(board: Board, taskId: string): { column: BoardColumn; task: TaskCard } | undefined {
  for (const column of board.columns) {
    const task = column.tasks.find((item) => item.id === taskId)

    if (task) return { column, task }
  }

  return undefined
}

/** Рассчитывает состояние WIP-лимита колонки. */
export function getWipState(column: BoardColumn): WipState {
  const used = column.tasks.length

  return {
    limit: column.wipLimit,
    used,
    isAtLimit: column.wipLimit !== null && used >= column.wipLimit,
    isOverLimit: column.wipLimit !== null && used > column.wipLimit,
  }
}

/** Можно ли добавить ещё одну карточку в колонку без нарушения WIP. */
export function canAcceptTask(column: BoardColumn): boolean {
  return column.wipLimit === null || column.tasks.length < column.wipLimit
}

/**
 * Считает прогресс по данным доски: завершённые — карточки последней
 * колонки потока, процент — их доля от общего числа.
 */
export function getBoardProgress(board: Board): BoardProgress {
  const total = board.columns.reduce((sum, column) => sum + column.tasks.length, 0)
  const completed = getLastColumn(board.columns)?.tasks.length ?? 0
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100)

  return { completed, total, percent }
}

/** Завершена ли карточка: она лежит в последней колонке потока — этапе «Готово». */
export function isTaskCompleted(task: TaskCard, column: BoardColumn, columns: BoardColumn[]): boolean {
  return getLastColumn(columns)?.id === column.id && column.tasks.some((item) => item.id === task.id)
}

/** Генерирует идентификатор для новых карточек и колонок. */
export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

/**
 * Добавляет задачу в конец колонки. Правила те же, что будут на сервере:
 * непустое название и свободный слот WIP-лимита. Исходная доска не меняется.
 */
export function addTaskToColumn(board: Board, columnId: string, input: NewTaskInput): AddTaskResult {
  const title = input.title.trim()

  if (title.length < 2) {
    return { task: null, rejection: 'invalid-title' }
  }

  const column = board.columns.find((candidate) => candidate.id === columnId)

  if (!column) {
    return { task: null, rejection: 'not-found' }
  }

  if (!canAcceptTask(column)) {
    return { task: null, rejection: 'wip-limit' }
  }

  const task: TaskCard = {
    id: createId(),
    title,
    description: input.description?.trim() ?? '',
    priority: input.priority ?? 'medium',
    order: column.tasks.length,
    assigneeId: input.assigneeId ?? null,
    assigneeName: input.assigneeName ?? null,
    dueDate: input.dueDate ?? null,
    estimate: input.estimate ?? null,
    tags: [],
    commentCount: 0,
  }

  return {
    task,
    board: {
      ...board,
      columns: board.columns.map((candidate) =>
        candidate.id === columnId
          ? { ...candidate, tasks: reindex([...candidate.tasks, task]) }
          : candidate,
      ),
    },
  }
}

/**
 * Переносит карточку в другую колонку с проверкой WIP-лимита.
 * Серверная реализация повторит это правило на API; здесь — клиентская
 * имитация для каркаса и мгновенной обратной связи.
 */
export function moveTaskToColumn(board: Board, taskId: string, targetColumnId: string): MoveTaskResult {
  const source = findTask(board, taskId)
  const targetColumn = board.columns.find((column) => column.id === targetColumnId)

  if (!source || !targetColumn) {
    return { moved: false, rejection: 'not-found', targetColumnId }
  }

  if (source.column.id === targetColumn.id) {
    return { moved: false, rejection: 'same-position', targetColumnId }
  }

  if (!canAcceptTask(targetColumn)) {
    return { moved: false, rejection: 'wip-limit', targetColumnId }
  }

  const columns = board.columns.map((column) => {
    if (column.id === source.column.id) {
      return {
        ...column,
        tasks: reindex(column.tasks.filter((item) => item.id !== taskId)),
      }
    }

    if (column.id === targetColumn.id) {
      return { ...column, tasks: reindex([...column.tasks, source.task]) }
    }

    return column
  })

  return { moved: true, board: { ...board, columns }, targetColumnId }
}

/** Следующая колонка в потоке — для доступного перемещения кнопкой. */
export function getNextColumn(board: Board, columnId: string): BoardColumn | undefined {
  return getAdjacentColumn(board, columnId, 1)
}

/** Предыдущая колонка в потоке. */
export function getPreviousColumn(board: Board, columnId: string): BoardColumn | undefined {
  return getAdjacentColumn(board, columnId, -1)
}

function getAdjacentColumn(board: Board, columnId: string, offset: -1 | 1): BoardColumn | undefined {
  const ordered = [...board.columns].sort(compareColumns)
  const index = ordered.findIndex((column) => column.id === columnId)

  return index >= 0 ? ordered[index + offset] : undefined
}

/** Обновляет поля карточки, сохраняя её позицию и колонку. */
export function updateTaskInBoard(
  board: Board,
  taskId: string,
  patch: Partial<Pick<TaskCard, 'title' | 'description' | 'priority' | 'assigneeId' | 'dueDate' | 'estimate'>>,
): Board | null {
  const source = findTask(board, taskId)

  if (!source) return null

  return {
    ...board,
    columns: board.columns.map((column) =>
      column.id === source.column.id
        ? {
          ...column,
          tasks: column.tasks.map((task) => (task.id === taskId ? { ...task, ...patch } : task)),
        }
        : column,
    ),
  }
}

/** Удаляет карточку и пересчитывает порядок оставшихся в колонке. */
export function deleteTaskFromBoard(board: Board, taskId: string): DeleteTaskResult {
  const source = findTask(board, taskId)

  if (!source) return { deleted: false }

  return {
    deleted: true,
    board: {
      ...board,
      columns: board.columns.map((column) =>
        column.id === source.column.id
          ? { ...column, tasks: reindex(column.tasks.filter((task) => task.id !== taskId)) }
          : column,
      ),
    },
  }
}

/** Удаляет все карточки со всех колонок, сохраняя сами колонки и WIP-лимиты. */
export function clearAllTasksFromBoard(board: Board): ClearTasksResult {
  const cleared = board.columns.reduce((sum, column) => sum + column.tasks.length, 0)

  if (cleared === 0) return { board, cleared: 0 }

  return {
    board: {
      ...board,
      columns: board.columns.map((column) => (column.tasks.length === 0 ? column : { ...column, tasks: [] })),
    },
    cleared,
  }
}

/** Приводит порядок колонок к непрерывной последовательности с нуля. */
export function normalizeColumns(columns: BoardColumn[]): BoardColumn[] {
  return [...columns]
    .sort(compareColumns)
    .map((column, order) => ({ ...column, order }))
}

/** Заменяет набор колонок доски, сохраняя карточки переданных колонок. */
export function replaceColumnsInBoard(board: Board, columns: BoardColumn[]): Board {
  return { ...board, columns: normalizeColumns(columns) }
}
