import type { PatternDefinition } from '@/types/pattern'
import { abstractFactory } from './abstract-factory'
import { adapter } from './adapter'
import { bridge } from './bridge'
import { builder } from './builder'
import { chainOfResponsibility } from './chain-of-responsibility'
import { command } from './command'
import { composite } from './composite'
import { decorator } from './decorator'
import { facade } from './facade'
import { flyweight } from './flyweight'
import { factoryMethod } from './factory-method'
import { interpreter } from './interpreter'
import { iterator } from './iterator'
import { mediator } from './mediator'
import { memento } from './memento'
import { observer } from './observer'
import { prototype } from './prototype'
import { proxy } from './proxy'
import { singleton } from './singleton'
import { statePattern } from './state'
import { strategy } from './strategy'
import { templateMethod } from './template-method'
import { visitor } from './visitor'

/**
 * Every pattern, in catalog order (catalog.ts): the order of the sidebar and home page.
 */
export const patterns: PatternDefinition[] = [
  factoryMethod,
  abstractFactory,
  builder,
  prototype,
  singleton,
  adapter,
  bridge,
  composite,
  decorator,
  facade,
  flyweight,
  proxy,
  chainOfResponsibility,
  command,
  interpreter,
  iterator,
  mediator,
  memento,
  observer,
  statePattern,
  strategy,
  templateMethod,
  visitor,
]

export function getPattern(id: string | undefined): PatternDefinition | undefined {
  return patterns.find((p) => p.id === id)
}
