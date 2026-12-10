import { useParams } from 'react-router'
import { PatternPage } from '@/components/PatternPage'
import { getPattern } from '@/patterns/registry'
import { NotFoundPage } from './NotFoundPage'

export function PatternRoute() {
  const { id } = useParams()
  const pattern = getPattern(id)
  if (pattern) return <PatternPage key={pattern.id} pattern={pattern} />
  return <NotFoundPage />
}
