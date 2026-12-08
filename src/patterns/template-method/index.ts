import { lazy } from 'react'
import { definePattern } from '../define'
import { templateMethodCode } from './code'
import { bn } from './content.bn'
import { en } from './content.en'

export const templateMethod = definePattern({
  id: 'template-method',
  category: 'behavioral',
  icon: '📋',
  content: { en, bn },
  code: templateMethodCode,
  Visual: lazy(() => import('./Visual')),
})
