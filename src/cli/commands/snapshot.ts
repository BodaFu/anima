import { Anima } from '../../anima.js'
import { exportSnapshot, importSnapshot } from '../../storage/snapshot.js'

export function runSnapshot(args: string[]): void {
  const action = args[0]

  if (action === 'export') {
    const outputPath = args[1] ?? 'anima-snapshot.json'
    const anima = new Anima()
    exportSnapshot(outputPath)
    console.log(`快照已导出到: ${outputPath}`)
    anima.shutdown()
  } else if (action === 'import') {
    const inputPath = args[1]
    if (!inputPath) {
      console.error('用法: anima snapshot import <文件路径>')
      process.exit(1)
    }
    const anima = new Anima()
    importSnapshot(inputPath)
    console.log(`快照已导入: ${inputPath}`)
    anima.shutdown()
  } else {
    console.error('用法: anima snapshot <export|import> [路径]')
    process.exit(1)
  }
}
