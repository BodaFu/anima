import type { Anima } from '../../anima.js'
import { getStage } from '../../core/relationships.js'
import { getLatestJournals } from '../../storage/repos/journal-repo.js'

export function registerResources(server: { resource: Function }, anima: Anima): void {
  server.resource(
    'identity',
    'anima://identity',
    { description: '当前身份定义' },
    async () => {
      const identity = anima.identity.get()
      return {
        contents: [{
          uri: 'anima://identity',
          mimeType: 'application/json',
          text: JSON.stringify(identity, null, 2),
        }],
      }
    },
  )

  server.resource(
    'emotions',
    'anima://emotions',
    { description: '当前情绪状态（数值 + 语义）' },
    async () => {
      const output = anima.emotions.getOutput()
      return {
        contents: [{
          uri: 'anima://emotions',
          mimeType: 'application/json',
          text: JSON.stringify(output, null, 2),
        }],
      }
    },
  )

  server.resource(
    'relationships',
    'anima://relationships',
    { description: '所有关系概览' },
    async () => {
      const all = anima.relationships.getAll().map((r) => ({
        id: r.id,
        displayName: r.displayName,
        depth: r.depth,
        stage: getStage(r.depth),
        lastInteraction: r.lastInteraction,
        totalInteractions: r.totalInteractions,
      }))
      return {
        contents: [{
          uri: 'anima://relationships',
          mimeType: 'application/json',
          text: JSON.stringify(all, null, 2),
        }],
      }
    },
  )

  server.resource(
    'journal-latest',
    'anima://journal/latest',
    { description: '最近的内心日记' },
    async () => {
      const journals = getLatestJournals(undefined, 5)
      return {
        contents: [{
          uri: 'anima://journal/latest',
          mimeType: 'application/json',
          text: JSON.stringify(journals, null, 2),
        }],
      }
    },
  )
}
