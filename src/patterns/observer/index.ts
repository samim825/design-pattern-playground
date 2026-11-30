import { lazy } from 'react'
import { definePattern } from '../define'
import { observerCode } from './code'
import { bn } from './content.bn'
import { en } from './content.en'

export const observer = definePattern({
  id: 'observer',
  category: 'behavioral',
  icon: '👀',
  content: { en, bn },
  code: observerCode,
  Visual: lazy(() => import('./Visual')),
})
