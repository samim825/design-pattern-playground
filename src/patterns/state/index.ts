import { lazy } from 'react'
import { definePattern } from '../define'
import { stateCode } from './code'
import { bn } from './content.bn'
import { en } from './content.en'

export const statePattern = definePattern({
  id: 'state',
  category: 'behavioral',
  icon: '🚦',
  content: { en, bn },
  code: stateCode,
  Visual: lazy(() => import('./Visual')),
})
