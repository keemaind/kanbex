import { useEffect, useState } from 'react'

import {
  changePassword,
  deleteAvatar,
  describeApiError,
  updateDisplayName,
  uploadAvatar,
} from '@/shared/api'
import { fileToAvatarFile, validateAvatarFile } from '@/shared/lib'
import type { CurrentUser } from '@/shared/types'

export interface ProfileNotice {
  tone: 'success' | 'danger'
  text: string
}

/**
 * Состояние и операции страницы профиля: аватар, отображаемое имя
 * и смена пароля. Страница рендерит секции и вызывает обработчики.
 */
export function useProfileSettings(user: CurrentUser | null, updateUser: (user: CurrentUser) => void) {
  const [avatarSaving, setAvatarSaving] = useState(false)
  const [avatarNotice, setAvatarNotice] = useState<ProfileNotice | null>(null)

  const [name, setName] = useState(user?.displayName ?? '')
  const [nameSaving, setNameSaving] = useState(false)
  const [nameNotice, setNameNotice] = useState<ProfileNotice | null>(null)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [repeatPassword, setRepeatPassword] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordNotice, setPasswordNotice] = useState<ProfileNotice | null>(null)

  useEffect(() => {
    if (user) {
      setName(user.displayName)
    }
  }, [user])

  const saveName = () => {
    setNameSaving(true)
    setNameNotice(null)
    updateDisplayName(name.trim())
      .then((updated) => {
        updateUser(updated)
        setNameNotice({ tone: 'success', text: 'Имя обновлено.' })
      })
      .catch((cause: unknown) => {
        setNameNotice({ tone: 'danger', text: describeApiError(cause) })
      })
      .finally(() => setNameSaving(false))
  }

  const changeUserPassword = () => {
    setPasswordSaving(true)
    setPasswordNotice(null)
    changePassword({ currentPassword, newPassword })
      .then(() => {
        setCurrentPassword('')
        setNewPassword('')
        setRepeatPassword('')
        setPasswordNotice({ tone: 'success', text: 'Пароль изменён.' })
      })
      .catch((cause: unknown) => {
        setPasswordNotice({ tone: 'danger', text: describeApiError(cause) })
      })
      .finally(() => setPasswordSaving(false))
  }

  const uploadAvatarFile = (file: File | undefined) => {
    if (!file) return

    const validationError = validateAvatarFile(file)

    if (validationError) {
      setAvatarNotice({ tone: 'danger', text: validationError })

      return
    }

    setAvatarSaving(true)
    setAvatarNotice(null)
    fileToAvatarFile(file)
      .then((prepared) => uploadAvatar(prepared))
      .then((updated) => {
        updateUser(updated)
        setAvatarNotice({ tone: 'success', text: 'Аватар обновлён.' })
      })
      .catch((cause: unknown) => {
        setAvatarNotice({ tone: 'danger', text: describeApiError(cause) })
      })
      .finally(() => setAvatarSaving(false))
  }

  const removeAvatar = () => {
    setAvatarSaving(true)
    setAvatarNotice(null)
    deleteAvatar()
      .then((updated) => {
        updateUser(updated)
        setAvatarNotice({ tone: 'success', text: 'Аватар удалён.' })
      })
      .catch((cause: unknown) => {
        setAvatarNotice({ tone: 'danger', text: describeApiError(cause) })
      })
      .finally(() => setAvatarSaving(false))
  }

  return {
    avatar: {
      saving: avatarSaving,
      notice: avatarNotice,
      upload: uploadAvatarFile,
      remove: removeAvatar,
    },
    name: {
      value: name,
      setValue: setName,
      saving: nameSaving,
      notice: nameNotice,
      changed: name.trim() !== (user?.displayName ?? '') && name.trim().length >= 2,
      save: saveName,
    },
    password: {
      currentPassword,
      setCurrentPassword,
      newPassword,
      setNewPassword,
      repeatPassword,
      setRepeatPassword,
      saving: passwordSaving,
      notice: passwordNotice,
      valid: currentPassword.length > 0 && newPassword.length >= 8 && newPassword === repeatPassword,
      change: changeUserPassword,
    },
  }
}
