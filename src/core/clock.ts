/**
 * 内部时钟：感知时间流逝、计算时间差。
 */
export class AnimaClock {
  private startedAt: Date

  constructor() {
    this.startedAt = new Date()
  }

  now(): string {
    return new Date().toISOString()
  }

  aliveForMs(): number {
    return Date.now() - this.startedAt.getTime()
  }

  aliveForHuman(): string {
    const ms = this.aliveForMs()
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (days > 0) return `${days} 天 ${hours % 24} 小时`
    if (hours > 0) return `${hours} 小时 ${minutes % 60} 分钟`
    if (minutes > 0) return `${minutes} 分钟`
    return `${seconds} 秒`
  }

  hoursSince(timestamp: string): number {
    const diff = Date.now() - new Date(timestamp).getTime()
    return diff / (60 * 60 * 1000)
  }

  daysSince(timestamp: string): number {
    return this.hoursSince(timestamp) / 24
  }

  currentHour(): number {
    return new Date().getHours()
  }

  isNightTime(): boolean {
    const hour = this.currentHour()
    return hour >= 23 || hour < 6
  }
}
