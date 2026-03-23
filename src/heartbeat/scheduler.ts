export interface ScheduledJob {
  name: string
  intervalMs: number
  run: () => void | Promise<void>
}

export class Scheduler {
  private timers: Map<string, ReturnType<typeof setInterval>> = new Map()
  private running = false

  start(jobs: ScheduledJob[]): void {
    if (this.running) return
    this.running = true

    for (const job of jobs) {
      console.log(`[heartbeat] 注册任务: ${job.name} (每 ${this.formatInterval(job.intervalMs)})`)
      const timer = setInterval(async () => {
        try {
          await job.run()
        } catch (err) {
          console.error(`[heartbeat] 任务 ${job.name} 失败:`, err)
        }
      }, job.intervalMs)

      timer.unref()
      this.timers.set(job.name, timer)
    }
  }

  stop(): void {
    for (const [name, timer] of this.timers) {
      clearInterval(timer)
      console.log(`[heartbeat] 停止任务: ${name}`)
    }
    this.timers.clear()
    this.running = false
  }

  isRunning(): boolean {
    return this.running
  }

  private formatInterval(ms: number): string {
    if (ms < 60_000) return `${ms / 1000}s`
    if (ms < 3_600_000) return `${ms / 60_000}m`
    if (ms < 86_400_000) return `${ms / 3_600_000}h`
    return `${ms / 86_400_000}d`
  }
}
