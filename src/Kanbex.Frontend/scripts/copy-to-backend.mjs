import { cpSync, existsSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('../dist', import.meta.url))
const target = fileURLToPath(new URL('../../Kanbex.Backend/wwwroot/app', import.meta.url))

if (!existsSync(dist)) {
  console.error('Каталог dist не найден: сначала выполните vite build.')
  process.exit(1)
}

rmSync(target, { recursive: true, force: true })
cpSync(dist, target, { recursive: true })
console.log(`Ассеты скопированы: ${dist} -> ${target}`)
