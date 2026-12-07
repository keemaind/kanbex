export { KanbanBoard, type KanbanBoardProps } from './KanbanBoard.js'
export { BoardColumn, type BoardColumnProps } from './BoardColumn.js'
export { TaskCard, type TaskCardProps } from './TaskCard.js'
export { useBoard, type UseBoardResult, type TaskMetaPatch } from './useBoard.js'
export { useBoardMembers, isValidBoardId, type UseBoardMembersResult } from './useBoardMembers.js'
export { useBoardDialogs, type UseBoardDialogsResult, type BoardNotice } from './useBoardDialogs.js'
export { useBoardActions, type UseBoardActionsResult } from './useBoardActions.js'
export { ProjectRow, type ProjectRowProps } from './ProjectRow.js'
export { ProjectCreateDialog, type ProjectCreateDialogProps } from './ProjectCreateDialog.js'
export { TaskCreateDialog, type TaskCreateDialogProps } from './TaskCreateDialog.js'
export { TaskEditDialog, type TaskEditDialogProps, type TaskEditValues } from './TaskEditDialog.js'
export { BoardSettingsDialog, type BoardSettingsDialogProps, type BoardDetailsValues } from './BoardSettingsDialog.js'
export { ColumnManagerDialog, type ColumnManagerDialogProps } from './ColumnManagerDialog.js'
export { TagManagerDialog, type TagManagerDialogProps } from './TagManagerDialog.js'
export { TagPicker, type TagPickerProps } from './TagPicker.js'
export { TagColorPicker, tagColorPresets } from './TagColorPicker.js'
export { TaskHistory, type TaskHistoryProps } from './TaskHistory.js'
export { TaskComments, type TaskCommentsProps } from './TaskComments.js'
export { useProjects, type UseProjectsResult } from './useProjects.js'
export { boardTemplates, type BoardTemplateInfo } from './boardTemplates.js'
export { pluralize, type PluralForms } from './pluralize.js'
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
} from './boardLogic.js'
