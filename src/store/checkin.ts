import dayjs from 'dayjs'
import { defineStore } from 'pinia'

export interface CheckinRecord {
  date: string // YYYY-MM-DD 格式
  time: string // HH:mm:ss 格式
  timestamp: number
}

export interface CheckinState {
  records: CheckinRecord[]
  lastCheckDate: string | null
  streak: number // 连续打卡天数
  totalDays: number // 总打卡天数
  missedDays: number // 未打卡天数（从首次打卡开始计算）
}

export const useCheckinStore = defineStore('checkin', {
  state: (): CheckinState => ({
    records: [],
    lastCheckDate: null,
    streak: 0,
    totalDays: 0,
    missedDays: 0,
  }),

  getters: {
    // 今日是否已打卡
    isCheckedInToday: (state): boolean => {
      const today = dayjs().format('YYYY-MM-DD')
      return state.lastCheckDate === today
    },

    // 获取指定月份的打卡记录
    getMonthRecords:
      state =>
        (year: number, month: number): CheckinRecord[] => {
          const yearMonth = `${year}-${String(month).padStart(2, '0')}`
          return state.records.filter(record =>
            record.date.startsWith(yearMonth),
          )
        },

    // 获取最近7天的打卡状态
    getWeekStatus: (state): { date: string, checked: boolean }[] => {
      const result: { date: string, checked: boolean }[] = []
      for (let i = 6; i >= 0; i--) {
        const date = dayjs().subtract(i, 'day').format('YYYY-MM-DD')
        const checked = state.records.some(r => r.date === date)
        result.push({ date, checked })
      }
      return result
    },

    // 连续未打卡天数
    missedStreak: (state): number => {
      if (!state.lastCheckDate)
        return 0
      const today = dayjs().format('YYYY-MM-DD')
      if (state.lastCheckDate === today)
        return 0
      return dayjs().diff(dayjs(state.lastCheckDate), 'day')
    },
  },

  actions: {
    // 打卡
    checkIn() {
      const now = dayjs()
      const today = now.format('YYYY-MM-DD')
      const time = now.format('HH:mm:ss')

      // 检查是否已经打卡
      if (this.lastCheckDate === today) {
        return { success: false, message: '今日已打卡' }
      }

      // 添加打卡记录
      const record: CheckinRecord = {
        date: today,
        time,
        timestamp: now.valueOf(),
      }
      this.records.push(record)

      // 更新连续打卡天数
      const yesterday = now.subtract(1, 'day').format('YYYY-MM-DD')
      if (this.lastCheckDate === yesterday) {
        this.streak += 1
      }
      else {
        this.streak = 1
      }

      this.lastCheckDate = today
      this.totalDays += 1

      return { success: true, message: '打卡成功！' }
    },

    // 检查某一天是否已打卡
    isCheckedOn(date: string): boolean {
      return this.records.some(r => r.date === date)
    },

    // 获取某天的打卡记录
    getRecordByDate(date: string): CheckinRecord | undefined {
      return this.records.find(r => r.date === date)
    },

    // 清除所有记录（用于测试）
    clearRecords() {
      this.records = []
      this.lastCheckDate = null
      this.streak = 0
      this.totalDays = 0
      this.missedDays = 0
    },
  },

  persist: true, // 持久化存储
})
