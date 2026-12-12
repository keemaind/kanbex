export { KanbanBoard, type KanbanBoardProps } from './components/KanbanBoard.js'
export { BoardColumn, type BoardColumnProps } from './components/BoardColumn.js'
export { TaskCard, type TaskCardProps } from './components/TaskCard.js'
export { useBoard, type UseBoardResult, type TaskMetaPatch } from './hooks/useBoard.js'
export { useBoardMembers, isValidBoardId, type UseBoardMembersResult } from './hooks/useBoardMembers.js'
export { useBoardDialogs, type UseBoardDialogsResult, type BoardNotice } from './hooks/useBoardDialogs.js'
export { useBoardActions, type UseBoardActionsResult } from './hooks/useBoardActions.js'
export { ProjectRow, type ProjectRowProps } from './components/ProjectRow.js'
export { ProjectCreateDialog, type ProjectCreateDialogProps } from './dialogs/ProjectCreateDialog.js'
export { TaskCreateDialog, type TaskCreateDialogProps } from './dialogs/TaskCreateDialog.js'
export { TaskEditDialog, type TaskEditDialogProps, type TaskEditValues } from './dialogs/TaskEditDialog.js'
export { BoardSettingsDialog, type BoardSettingsDialogProps, type BoardDetailsValues } from './dialogs/BoardSettingsDialog.js'
export { ColumnManagerDialog, type ColumnManagerDialogProps } from './dialogs/ColumnManagerDialog.js'
export { TagManagerDialog, type TagManagerDialogProps } from './dialogs/TagManagerDialog.js'
export { TagPicker, type TagPickerProps } from './components/TagPicker.js'
export { TagColorPicker, tagColorPresets } from './components/TagColorPicker.js'
export { TaskHistory, type TaskHistoryProps } from './components/TaskHistory.js'
export { TaskComments, type TaskCommentsProps } from './components/TaskComments.js'
export { useProjects, type UseProjectsResult } from './hooks/useProjects.js'
export { boardTemplates, type BoardTemplateInfo } from './lib/boardTemplates.js'
export { pluralize, type PluralForms } from './lib/pluralize.js'
export {
  addTaskToColumn,
  canAcceptTask,
  clearAllTasksFromBoard,
  getBoardProgress,
  getNextColumn,
  getPreviousColumn,
  getWipState,
  isTaskCompleted,
  moveTaskToColumn,
  type AddTaskResult,
  type BoardProgress,
  type MoveTaskResult,
  type NewTaskInput,
} from './lib/boardLogic.js'
