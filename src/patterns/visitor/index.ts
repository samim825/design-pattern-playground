import { lazy } from 'react'
import { definePattern } from '../define'
import { visitorCode } from './code'
import { bn } from './content.bn'
import { en } from './content.en'

export const visitor = definePattern({
  id: 'visitor',
  category: 'behavioral',
  icon: '🧳',
  content: { en, bn },
  code: visitorCode,
  Visual: lazy(() => import('./Visual')),
})
