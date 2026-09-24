// Резолвер алиаса '@/…' из vite.config.js плюс достройка расширения — чтобы
// модули src/ запускались в node так же, как их собирает vite.
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const SRC = new URL('../src/', import.meta.url)
const EXTENSIONS = ['', '.js', '.mjs', '/index.js']

export function resolve(specifier, context, next) {
  if (!specifier.startsWith('@/')) return next(specifier, context)
  const base = new URL(specifier.slice(2), SRC)
  for (const ext of EXTENSIONS) {
    const candidate = new URL(base.href + ext)
    if (existsSync(fileURLToPath(candidate))) return next(candidate.href, context)
  }
  return next(base.href, context)
}
