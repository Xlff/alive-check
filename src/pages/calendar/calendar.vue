<script lang="ts" setup>
import dayjs from 'dayjs'
import { useCheckinStore } from '@/store'
import 'dayjs/locale/zh-cn'

defineOptions({
  name: 'Calendar',
})

dayjs.locale('zh-cn')

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '打卡日历',
  },
})

const checkinStore = useCheckinStore()

// 当前年月
const currentYear = ref(dayjs().year())
const currentMonth = ref(dayjs().month() + 1)

// 月份名称
const monthName = computed(() => {
  return `${currentYear.value}年${currentMonth.value}月`
})

// 周标题
const weekDays = ['日', '一', '二', '三', '四', '五', '六']

// 生成日历数据
interface CalendarDay {
  date: string
  day: number
  isCurrentMonth: boolean
  isToday: boolean
  isChecked: boolean
  checkTime?: string
}

const calendarDays = computed((): CalendarDay[] => {
  const days: CalendarDay[] = []
  const firstDay = dayjs(`${currentYear.value}-${currentMonth.value}-01`)
  const daysInMonth = firstDay.daysInMonth()
  const startWeekday = firstDay.day()
  const today = dayjs().format('YYYY-MM-DD')

  // 上个月的填充日
  const prevMonth = firstDay.subtract(1, 'month')
  const prevDaysInMonth = prevMonth.daysInMonth()
  for (let i = startWeekday - 1; i >= 0; i--) {
    const date = prevMonth.date(prevDaysInMonth - i).format('YYYY-MM-DD')
    days.push({
      date,
      day: prevDaysInMonth - i,
      isCurrentMonth: false,
      isToday: false,
      isChecked: checkinStore.isCheckedOn(date),
    })
  }

  // 当月日期
  for (let i = 1; i <= daysInMonth; i++) {
    const date = firstDay.date(i).format('YYYY-MM-DD')
    const record = checkinStore.getRecordByDate(date)
    days.push({
      date,
      day: i,
      isCurrentMonth: true,
      isToday: date === today,
      isChecked: !!record,
      checkTime: record?.time,
    })
  }

  // 下个月的填充日
  const remainingDays = 42 - days.length // 6行 * 7天
  const nextMonth = firstDay.add(1, 'month')
  for (let i = 1; i <= remainingDays; i++) {
    const date = nextMonth.date(i).format('YYYY-MM-DD')
    days.push({
      date,
      day: i,
      isCurrentMonth: false,
      isToday: false,
      isChecked: checkinStore.isCheckedOn(date),
    })
  }

  return days
})

// 统计数据
const checkedCount = computed(() => {
  return checkinStore.getMonthRecords(currentYear.value, currentMonth.value)
    .length
})

const daysInMonth = computed(() => {
  return dayjs(`${currentYear.value}-${currentMonth.value}-01`).daysInMonth()
})

const checkedRate = computed(() => {
  const rate = (checkedCount.value / daysInMonth.value) * 100
  return rate.toFixed(0)
})

// 切换月份
function prevMonth() {
  if (currentMonth.value === 1) {
    currentMonth.value = 12
    currentYear.value--
  }
  else {
    currentMonth.value--
  }
}

function nextMonth() {
  const now = dayjs()
  const target = dayjs(`${currentYear.value}-${currentMonth.value}-01`).add(
    1,
    'month',
  )
  if (target.isAfter(now, 'month')) {
    uni.showToast({ title: '不能查看未来月份', icon: 'none' })
    return
  }
  if (currentMonth.value === 12) {
    currentMonth.value = 1
    currentYear.value++
  }
  else {
    currentMonth.value++
  }
}

function goBack() {
  uni.navigateBack()
}

// 选中日期详情
const selectedDay = ref<CalendarDay | null>(null)

function selectDay(day: CalendarDay) {
  if (day.isCurrentMonth) {
    selectedDay.value = day
  }
}
</script>

<template>
  <view class="calendar-container">
    <!-- 顶部导航 -->
    <view class="nav-bar">
      <view class="nav-back" @click="goBack">
        <text class="i-carbon-arrow-left" />
      </view>
      <text class="nav-title">打卡日历</text>
      <view class="nav-placeholder" />
    </view>

    <!-- 月份选择器 -->
    <view class="month-selector">
      <view class="selector-btn" @click="prevMonth">
        <text class="i-carbon-chevron-left" />
      </view>
      <text class="month-name">{{ monthName }}</text>
      <view class="selector-btn" @click="nextMonth">
        <text class="i-carbon-chevron-right" />
      </view>
    </view>

    <!-- 统计卡片 -->
    <view class="stats-cards">
      <view class="stat-card">
        <text class="stat-value">{{ checkedCount }}</text>
        <text class="stat-label">本月打卡</text>
      </view>
      <view class="stat-card">
        <text class="stat-value">{{ checkedRate }}%</text>
        <text class="stat-label">出勤率</text>
      </view>
      <view class="stat-card">
        <text class="stat-value">{{ checkinStore.streak }}</text>
        <text class="stat-label">连续天数</text>
      </view>
    </view>

    <!-- 日历主体 -->
    <view class="calendar-main">
      <!-- 周标题 -->
      <view class="week-header">
        <view v-for="day in weekDays" :key="day" class="week-cell">
          {{ day }}
        </view>
      </view>

      <!-- 日期网格 -->
      <view class="days-grid">
        <view
          v-for="(day, index) in calendarDays"
          :key="index"
          class="day-cell"
          :class="{
            'other-month': !day.isCurrentMonth,
            'today': day.isToday,
            'checked': day.isChecked,
            'selected': selectedDay?.date === day.date,
          }"
          @click="selectDay(day)"
        >
          <text class="day-number">{{ day.day }}</text>
          <view v-if="day.isChecked && day.isCurrentMonth" class="check-dot" />
        </view>
      </view>
    </view>

    <!-- 选中日期详情 -->
    <view v-if="selectedDay" class="day-detail">
      <view class="detail-header">
        <text class="detail-date">
          {{
            dayjs(selectedDay.date).format("M月D日 dddd")
          }}
        </text>
        <view v-if="selectedDay.isChecked" class="detail-status checked">
          <text class="i-carbon-checkmark-filled" />
          已打卡
        </view>
        <view v-else class="detail-status missed">
          <text class="i-carbon-close" />
          未打卡
        </view>
      </view>
      <view
        v-if="selectedDay.isChecked && selectedDay.checkTime"
        class="detail-time"
      >
        打卡时间: {{ selectedDay.checkTime }}
      </view>
    </view>

    <!-- 图例 -->
    <view class="legend">
      <view class="legend-item">
        <view class="legend-dot checked" />
        <text>已打卡</text>
      </view>
      <view class="legend-item">
        <view class="legend-dot today" />
        <text>今天</text>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.calendar-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  padding-bottom: calc(env(safe-area-inset-bottom) + 40rpx);
}

.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 80rpx 32rpx 32rpx;

  .nav-back {
    width: 64rpx;
    height: 64rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: 40rpx;
  }

  .nav-title {
    font-size: 36rpx;
    font-weight: 600;
    color: #fff;
  }

  .nav-placeholder {
    width: 64rpx;
  }
}

.month-selector {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 48rpx;
  padding: 16rpx 0;

  .selector-btn {
    width: 72rpx;
    height: 72rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.1);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: 32rpx;

    &:active {
      background: rgba(255, 255, 255, 0.2);
    }
  }

  .month-name {
    font-size: 40rpx;
    font-weight: 600;
    color: #fff;
    min-width: 240rpx;
    text-align: center;
  }
}

.stats-cards {
  display: flex;
  gap: 16rpx;
  padding: 32rpx;

  .stat-card {
    flex: 1;
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
    border-radius: 20rpx;
    padding: 24rpx 16rpx;
    text-align: center;
    border: 1rpx solid rgba(255, 255, 255, 0.1);

    .stat-value {
      font-size: 48rpx;
      font-weight: 700;
      color: #00ff88;
    }

    .stat-label {
      font-size: 22rpx;
      color: rgba(255, 255, 255, 0.7);
      margin-top: 8rpx;
      display: block;
    }
  }
}

.calendar-main {
  background: rgba(255, 255, 255, 0.05);
  margin: 0 32rpx;
  border-radius: 24rpx;
  padding: 24rpx;
}

.week-header {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  margin-bottom: 16rpx;

  .week-cell {
    text-align: center;
    font-size: 26rpx;
    color: rgba(255, 255, 255, 0.5);
    padding: 12rpx 0;
  }
}

.days-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8rpx;

  .day-cell {
    aspect-ratio: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border-radius: 16rpx;
    position: relative;
    transition: all 0.2s ease;

    .day-number {
      font-size: 28rpx;
      color: #fff;
    }

    .check-dot {
      width: 12rpx;
      height: 12rpx;
      border-radius: 50%;
      background: #00ff88;
      position: absolute;
      bottom: 8rpx;
    }

    &.other-month {
      .day-number {
        color: rgba(255, 255, 255, 0.3);
      }
    }

    &.today {
      background: rgba(0, 255, 136, 0.2);
      border: 2rpx solid #00ff88;

      .day-number {
        color: #00ff88;
        font-weight: 600;
      }
    }

    &.checked {
      background: rgba(0, 255, 136, 0.1);
    }

    &.selected {
      background: rgba(0, 212, 170, 0.3);
      transform: scale(1.1);
    }

    &:active {
      transform: scale(0.95);
    }
  }
}

.day-detail {
  margin: 32rpx;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20rpx;
  padding: 28rpx;

  .detail-header {
    display: flex;
    align-items: center;
    justify-content: space-between;

    .detail-date {
      font-size: 32rpx;
      color: #fff;
      font-weight: 500;
    }

    .detail-status {
      display: flex;
      align-items: center;
      gap: 8rpx;
      font-size: 26rpx;
      padding: 8rpx 20rpx;
      border-radius: 20rpx;

      &.checked {
        background: rgba(0, 255, 136, 0.2);
        color: #00ff88;
      }

      &.missed {
        background: rgba(255, 82, 82, 0.2);
        color: #ff5252;
      }
    }
  }

  .detail-time {
    margin-top: 16rpx;
    font-size: 26rpx;
    color: rgba(255, 255, 255, 0.7);
  }
}

.legend {
  display: flex;
  justify-content: center;
  gap: 48rpx;
  padding: 32rpx;

  .legend-item {
    display: flex;
    align-items: center;
    gap: 12rpx;
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.6);

    .legend-dot {
      width: 20rpx;
      height: 20rpx;
      border-radius: 50%;

      &.checked {
        background: #00ff88;
      }

      &.today {
        border: 2rpx solid #00ff88;
        background: transparent;
      }
    }
  }
}
</style>
