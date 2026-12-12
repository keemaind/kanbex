import { useEffect } from 'react'

import { Link, useNavigate, useParams } from 'react-router'

import { useAuth } from '@/features/auth'
import {
  BoardSettingsDialog,
  ColumnManagerDialog,
  KanbanBoard,
  TagManagerDialog,
  TaskCreateDialog,
  TaskEditDialog,
  getBoardProgress,
  isValidBoardId,
  pluralize,
  useBoard,
  useBoardActions,
  useBoardDialogs,
  useBoardMembers,
} from '@/features/boards'
import { ArrowBackIcon, FolderIcon, MoreIcon, PlusIcon } from '@/shared/ui'
import {
  AppButton,
  AppDialog,
  AppIconButton,
  AppMenu,
  AppMenuItem,
  EmptyState,
  LoadingState,
  StatusBadge,
} from '@kanbex/ui'

type SaveTone = 'info' | 'danger' | 'warning' | 'success'

/**
 * Рабочая область проекта: шапка с прогрессом, панель создания задачи
 * и канбан-доска. Данные и операции живут в useBoard/useBoardActions,
 * состояние диалогов — в useBoardDialogs.
 */
export function BoardPage() {
  const { boardId = '' } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const boardState = useBoard(boardId)
  const { board, role, loading, error, saveError, saving, dirty, conflict, lastMove, save } = boardState
  const { members, refreshMembers } = useBoardMembers(boardId)
  const dialogs = useBoardDialogs()
  const actions = useBoardActions(boardState, dialogs, refreshMembers)

  useEffect(() => {
    if (!dirty) return

    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }

    window.addEventListener('beforeunload', handler)

    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])

  if (!isValidBoardId(boardId)) {
    return (
      <div className="kb-page">
        <EmptyState
          title="Некорректный идентификатор доски"
          description="Идентификатор в адресе должен быть GUID. Выберите проект из списка — и адрес будет сформирован правильно."
          actionLabel="К списку проектов"
          onAction={() => {
            navigate('/boards')
          }}
        />
      </div>
    )
  }

  if (loading) {
    return <BoardPageLoading />
  }

  if (error && !board) {
    return (
      <div className="kb-page">
        <EmptyState
          title="Доска не найдена"
          description={error}
          actionLabel="К списку проектов"
          onAction={() => navigate('/boards')}
        />
      </div>
    )
  }

  if (!board) return null

  const isCreator = role === 'creator'
  const progress = getBoardProgress(board)
  const quickAddColumn = [...board.columns].sort((a, b) => a.order - b.order)[0] ?? null
  const wipRejection = lastMove !== null && !lastMove.moved && lastMove.rejection === 'wip-limit'
  const createColumn = dialogs.createColumnId
    ? board.columns.find((column) => column.id === dialogs.createColumnId) ?? null
    : null
  const editingTask = dialogs.editTaskId
    ? board.columns.flatMap((column) => column.tasks).find((task) => task.id === dialogs.editTaskId) ?? null
    : null
  const editingTaskColumn = dialogs.editTaskId
    ? board.columns.find((column) => column.tasks.some((task) => task.id === dialogs.editTaskId)) ?? null
    : null

  const saveTone: SaveTone = saving
    ? 'info'
    : conflict || saveError
      ? 'danger'
      : dirty
        ? 'warning'
        : 'success'
  const saveLabel = saving
    ? 'Сохранение…'
    : conflict
      ? 'Конфликт версии'
      : saveError
        ? 'Ошибка сохранения'
        : dirty
          ? 'Есть изменения'
          : 'Сохранено'

  return (
    <div className="kb-workspace">
      <header className="kb-project-header">
        <div className="kb-project-header__main">
          <Link className="kb-project-header__back" to="/boards">
            <ArrowBackIcon />
            Мои проекты
          </Link>
          <div className="kb-project-header__row">
            <span className="kb-project-header__icon" aria-hidden="true">
              <FolderIcon />
            </span>
            <div className="kb-project-header__titles">
              <h1 className="kb-project-header__title">{board.title}</h1>
              {board.description ? <p className="kb-project-header__lead">{board.description}</p> : null}
            </div>
            <div
              className="kb-project-header__progress"
              title={`Завершено ${progress.completed} из ${progress.total} задач`}
            >
              <span className="kb-project-header__progress-value">{progress.percent}%</span>
              <span className="kb-project-header__progress-track" aria-hidden="true">
                <span
                  className="kb-project-header__progress-bar"
                  style={{ width: `${progress.percent}%` }}
                />
              </span>
              <span className="kb-project-header__progress-caption">
                {progress.completed} из {progress.total}
              </span>
            </div>
            <span className={`kb-save-indicator kb-save-indicator--${saveTone}`}>
              <span className="kb-save-indicator__dot" aria-hidden="true" />
              {saveLabel}
            </span>
          </div>
        </div>
        <div className="kb-project-header__tools">
          <AppMenu
            align="end"
            aria-label="Меню доски"
            trigger={
              <AppIconButton variant="standard" size="sm" icon={<MoreIcon />} aria-label="Меню доски" />
            }
          >
            <AppMenuItem
              disabled={saving || !dirty}
              onClick={() => void save().catch(() => undefined)}
            >
              Сохранить
            </AppMenuItem>
            <AppMenuItem disabled={saving || progress.total === 0} onClick={() => dialogs.setClearOpen(true)}>
              Очистить задачи
            </AppMenuItem>
            {isCreator ? (
              <AppMenuItem disabled={saving} onClick={() => dialogs.setResetOpen(true)}>
                Сбросить доску
              </AppMenuItem>
            ) : null}
          </AppMenu>
        </div>
      </header>

      <div className="kb-toolbar">
        <AppButton
          variant="filled"
          size="sm"
          className="kb-add-task"
          startIcon={<PlusIcon />}
          disabled={quickAddColumn === null}
          title={quickAddColumn ? 'Добавить задачу в первую колонку' : 'Сначала добавьте колонку'}
          onClick={() => quickAddColumn && dialogs.setCreateColumnId(quickAddColumn.id)}
        >
          Добавить задачу
        </AppButton>
        {isCreator ? (
          <AppButton variant="outlined" size="sm" onClick={() => dialogs.setSettingsOpen(true)}>
            Настройки проекта
          </AppButton>
        ) : null}
        <AppButton variant="outlined" size="sm" onClick={() => dialogs.setColumnsOpen(true)}>
          Настройки колонок
        </AppButton>
        {isCreator ? (
          <AppButton variant="outlined" size="sm" onClick={() => dialogs.setTagsOpen(true)}>
            Теги
          </AppButton>
        ) : null}
      </div>

      <KanbanBoard
        columns={board.columns}
        members={members}
        currentUserId={user?.id ?? null}
        onMoveTask={actions.moveTask}
        onOpenTask={(task) => dialogs.setEditTaskId(task.id)}
        onCreateTask={(columnId) => dialogs.setCreateColumnId(columnId)}
      />

      {saveError ? <StatusBadge tone="danger" withDot>{saveError}</StatusBadge> : null}
      <div className="kb-board__feedback" role="status" aria-live="polite">
        {dialogs.notice ? (
          <StatusBadge tone={dialogs.notice.tone} withDot>
            {dialogs.notice.text}
          </StatusBadge>
        ) : wipRejection ? (
          <StatusBadge tone="danger" withDot>
            Перемещение отклонено: в целевой колонке достигнут WIP-лимит.
          </StatusBadge>
        ) : lastMove?.moved ? (
          <StatusBadge tone="success" withDot>
            Карточка перемещена.
          </StatusBadge>
        ) : (
          <span className="kb-board__feedback-idle">
            Изменения сохраняются автоматически; кнопка «Сохранить» отправляет их сразу.
          </span>
        )}
      </div>

      {editingTask && editingTaskColumn ? (
        <TaskEditDialog
          task={editingTask}
          columnTitle={editingTaskColumn.title}
          boardId={boardId}
          columns={board.columns}
          members={members}
          currentUserId={user?.id ?? null}
          isCreator={isCreator}
          onCommentCountChange={(count) => boardState.updateTaskMeta(editingTask.id, { commentCount: count })}
          onTagsChange={(tags) => boardState.updateTaskMeta(editingTask.id, { tags })}
          onSave={actions.editTask}
          onDelete={() => {
            dialogs.setTaskToDelete(editingTask)
            dialogs.setEditTaskId(null)
          }}
          onCancel={() => dialogs.setEditTaskId(null)}
        />
      ) : null}

      <AppDialog
        open={dialogs.taskToDelete !== null}
        title="Удалить карточку?"
        description={dialogs.taskToDelete ? `Карточка «${dialogs.taskToDelete.title}» будет удалена.` : undefined}
        confirmLabel="Удалить"
        onConfirm={actions.confirmDeleteTask}
        onCancel={() => dialogs.setTaskToDelete(null)}
      />

      {dialogs.settingsOpen ? (
        <BoardSettingsDialog
          board={board}
          onSave={actions.saveSettings}
          onVisibilityChange={actions.changeVisibility}
          onClose={actions.closeSettings}
        />
      ) : null}

      {dialogs.tagsOpen ? (
        <TagManagerDialog
          boardId={board.id}
          onTagUpdated={actions.tagUpdated}
          onTagDeleted={actions.tagDeleted}
          onClose={() => dialogs.setTagsOpen(false)}
        />
      ) : null}

      {dialogs.columnsOpen ? (
        <ColumnManagerDialog
          columns={board.columns}
          onApply={actions.applyColumns}
          onCancel={() => dialogs.setColumnsOpen(false)}
        />
      ) : null}

      <AppDialog
        open={dialogs.clearOpen}
        title="Удалить все задачи?"
        description={`С доски исчезнут ${progress.total} ${pluralize(progress.total, [
          'карточка',
          'карточки',
          'карточек',
        ])}. Колонки и WIP-лимиты останутся. Отменить действие нельзя.`}
        confirmLabel="Удалить все"
        onConfirm={actions.confirmClearTasks}
        onCancel={() => dialogs.setClearOpen(false)}
      />

      <AppDialog
        open={dialogs.resetOpen}
        title="Сбросить доску?"
        description="Все карточки и изменения будут заменены начальным учебным набором. Отменить это действие нельзя."
        confirmLabel="Сбросить"
        onConfirm={actions.confirmReset}
        onCancel={() => dialogs.setResetOpen(false)}
      />

      <AppDialog
        open={conflict}
        title="Доска изменена на сервере"
        description="Пока вы редактировали, доску сохранили в другой вкладке. Загрузите актуальную версию или сохраните свои изменения поверх неё."
        confirmLabel="Загрузить актуальную"
        cancelLabel={null}
        busy={saving}
        onConfirm={actions.reloadLatest}
        onCancel={() => undefined}
      >
        <AppButton variant="tonal" disabled={saving} onClick={actions.overwriteLatest}>
          Сохранить мои изменения поверх
        </AppButton>
      </AppDialog>

      {createColumn ? (
        <TaskCreateDialog
          columnTitle={createColumn.title}
          members={members}
          onCreate={actions.createTask}
          onCancel={() => dialogs.setCreateColumnId(null)}
        />
      ) : null}
    </div>
  )
}

/** Заготовка состояния загрузки доски для будущего API-запроса. */
export function BoardPageLoading() {
  return (
    <div className="kb-page">
      <LoadingState label="Загружаем доску…" />
    </div>
  )
}
