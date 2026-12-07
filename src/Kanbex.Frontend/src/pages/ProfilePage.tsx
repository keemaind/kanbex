import { useRef } from 'react'

import { useNavigate } from 'react-router'

import { useAuth } from '@/features/auth'
import { useProfileSettings } from '@/features/profile'
import { getInitials } from '@/shared/lib'
import { AppButton, AppTextField, StatusBadge } from '@kanbex/ui'

/** Страница профиля: аватар на сервере, имя, смена пароля и выход из аккаунта. */
export function ProfilePage() {
  const { user, updateUser, logout, pending } = useAuth()
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { avatar, name, password } = useProfileSettings(user, updateUser)
  const avatarUrl = user?.avatarUrl ?? null

  if (!user) return null

  const handleLogout = () => {
    void logout().then(() => navigate('/login', { replace: true }))
  }

  return (
    <div className="kb-page kb-profile-page">
      <header className="kb-page__head">
        <div>
          <h1 className="kb-page__title">Профиль</h1>
          <p className="kb-page__lead">{user.email}</p>
        </div>
      </header>

      <section className="kb-account-card" aria-labelledby="kb-profile-avatar-title">
        <h2 className="kb-account-card__title" id="kb-profile-avatar-title">
          Аватар
        </h2>
        <div className="kb-profile-avatar-row">
          {avatarUrl ? (
            <img className="kb-profile-avatar" src={avatarUrl} alt="Аватар пользователя" />
          ) : (
            <span className="kb-profile-avatar kb-profile-avatar--fallback" aria-hidden="true">
              {getInitials(user.displayName)}
            </span>
          )}
          <div className="kb-profile-actions">
            <AppButton
              variant="filled"
              size="sm"
              disabled={avatar.saving}
              onClick={() => fileInputRef.current?.click()}
            >
              {avatar.saving ? 'Сохраняем…' : 'Загрузить фото'}
            </AppButton>
            {avatarUrl ? (
              <AppButton variant="text" size="sm" disabled={avatar.saving} onClick={avatar.remove}>
                Удалить
              </AppButton>
            ) : null}
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="kb-profile-file-input"
          aria-label="Загрузить фото профиля"
          onChange={(event) => {
            avatar.upload(event.target.files?.[0])
            event.target.value = ''
          }}
        />
        {avatar.notice ? (
          <StatusBadge tone={avatar.notice.tone} withDot>
            {avatar.notice.text}
          </StatusBadge>
        ) : null}
      </section>

      <section className="kb-account-card" aria-labelledby="kb-profile-name-title">
        <h2 className="kb-account-card__title" id="kb-profile-name-title">
          Имя
        </h2>
        <AppTextField
          label="Отображаемое имя"
          value={name.value}
          onChange={(event) => name.setValue(event.target.value)}
          inputProps={{ maxLength: 120 }}
        />
        <div className="kb-profile-actions">
          <AppButton
            variant="filled"
            size="sm"
            disabled={!name.changed || name.saving}
            onClick={name.save}
          >
            {name.saving ? 'Сохраняем…' : 'Сохранить'}
          </AppButton>
        </div>
        {name.notice ? (
          <StatusBadge tone={name.notice.tone} withDot>
            {name.notice.text}
          </StatusBadge>
        ) : null}
      </section>

      <section className="kb-account-card" aria-labelledby="kb-profile-security-title">
        <h2 className="kb-account-card__title" id="kb-profile-security-title">
          Безопасность и доступ
        </h2>
        <div className="kb-security-fields">
          <AppTextField
            label="Текущий пароль"
            type="password"
            value={password.currentPassword}
            onChange={(event) => password.setCurrentPassword(event.target.value)}
            inputProps={{ autoComplete: 'current-password' }}
          />
          <AppTextField
            label="Новый пароль"
            type="password"
            value={password.newPassword}
            onChange={(event) => password.setNewPassword(event.target.value)}
            inputProps={{ autoComplete: 'new-password', minLength: 8 }}
          />
          <AppTextField
            label="Повторите новый пароль"
            type="password"
            value={password.repeatPassword}
            onChange={(event) => password.setRepeatPassword(event.target.value)}
            inputProps={{ autoComplete: 'new-password' }}
          />
        </div>
        <div className="kb-profile-actions">
          <AppButton
            variant="filled"
            size="sm"
            disabled={!password.valid || password.saving}
            onClick={password.change}
          >
            {password.saving ? 'Меняем…' : 'Сменить пароль'}
          </AppButton>
        </div>
        {password.notice ? (
          <StatusBadge tone={password.notice.tone} withDot>
            {password.notice.text}
          </StatusBadge>
        ) : null}
      </section>

      <section className="kb-account-card" aria-labelledby="kb-profile-signout-title">
        <h2 className="kb-account-card__title" id="kb-profile-signout-title">
          Учётная запись
        </h2>
        <div className="kb-profile-signout">
          <span className="kb-profile-signout__hint">Завершить сеанс на этом устройстве</span>
          <AppButton variant="outlined" size="sm" disabled={pending} onClick={handleLogout}>
            Выйти
          </AppButton>
        </div>
      </section>
    </div>
  )
}
