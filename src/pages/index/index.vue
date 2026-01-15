<script lang="ts" setup>
import dayjs from 'dayjs'
import { useCheckinStore, useContactsStore } from '@/store'

defineOptions({
  name: 'Home',
})
definePage({
  type: 'home',
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '还活着',
  },
})

const checkinStore = useCheckinStore()
const contactsStore = useContactsStore()

const isCheckedIn = computed(() => checkinStore.isCheckedInToday)
const streak = computed(() => checkinStore.streak)
const missedDays = computed(() => checkinStore.missedStreak)
const hasContacts = computed(() => contactsStore.hasContacts)

// 按钮动画状态
const isAnimating = ref(false)
const showSuccess = ref(false)

// 当前时间
const currentTime = ref(dayjs().format('HH:mm'))
const currentDate = ref(dayjs().format('YYYY年MM月DD日'))

// 更新时间
let timer: ReturnType<typeof setInterval>
onMounted(() => {
  timer = setInterval(() => {
    currentTime.value = dayjs().format('HH:mm')
    currentDate.value = dayjs().format('YYYY年MM月DD日')
  }, 1000)
})

onUnmounted(() => {
  clearInterval(timer)
})

// 打卡操作
function handleCheckIn() {
  if (isCheckedIn.value) {
    uni.showToast({
      title: '今日已打卡',
      icon: 'none',
    })
    return
  }

  isAnimating.value = true

  setTimeout(() => {
    const result = checkinStore.checkIn()
    isAnimating.value = false

    if (result.success) {
      showSuccess.value = true
      uni.vibrateShort({})

      setTimeout(() => {
        showSuccess.value = false
      }, 2000)

      uni.showToast({
        title: '打卡成功！',
        icon: 'success',
      })
    }
  }, 500)
}

// 周状态数据
const weekStatus = computed(() => checkinStore.getWeekStatus)

// 跳转到日历页面
function goToCalendar() {
  uni.navigateTo({ url: '/pages/calendar/calendar' })
}

// 跳转到联系人页面
function goToContacts() {
  uni.navigateTo({ url: '/pages/contacts/contacts' })
}
</script>

<template>
  <view class="home-container">
    <!-- 背景装饰 -->
    <view class="bg-decoration">
      <view class="circle circle-1" />
      <view class="circle circle-2" />
      <view class="circle circle-3" />
    </view>

    <!-- 顶部状态栏 -->
    <view class="status-bar">
      <view class="date-time">
        <text class="time">{{ currentTime }}</text>
        <text class="date">{{ currentDate }}</text>
      </view>
      <view v-if="!hasContacts" class="warning-badge" @click="goToContacts">
        <text class="i-carbon-warning text-lg" />
        <text>请添加紧急联系人</text>
      </view>
    </view>

    <!-- 主内容区 -->
    <view class="main-content">
      <!-- 打卡按钮 -->
      <view class="checkin-area">
        <view
          class="checkin-btn"
          :class="{
            checked: isCheckedIn,
            animating: isAnimating,
            success: showSuccess,
          }"
          @click="handleCheckIn"
        >
          <view class="btn-inner">
            <view v-if="isCheckedIn" class="checked-content">
              <text class="i-carbon-checkmark-filled checked-icon" />
              <text class="checked-text">今日已打卡</text>
            </view>
            <view v-else class="unchecked-content">
              <text class="btn-text">我还活着</text>
              <text class="btn-sub">点击打卡</text>
            </view>
          </view>
          <!-- 波纹效果 -->
          <view class="ripple ripple-1" />
          <view class="ripple ripple-2" />
          <view class="ripple ripple-3" />
        </view>
      </view>

      <!-- 统计信息 -->
      <view class="stats-area">
        <view class="stat-card" @click="goToCalendar">
          <text class="i-carbon-calendar stat-icon" />
          <view class="stat-info">
            <text class="stat-value">{{ streak }}</text>
            <text class="stat-label">连续打卡</text>
          </view>
        </view>
        <view class="stat-card" @click="goToContacts">
          <text class="i-carbon-user-multiple stat-icon" />
          <view class="stat-info">
            <text class="stat-value">{{ contactsStore.contactCount }}</text>
            <text class="stat-label">紧急联系人</text>
          </view>
        </view>
      </view>

      <!-- 周状态 -->
      <view class="week-status">
        <text class="week-title">本周打卡</text>
        <view class="week-days">
          <view
            v-for="(day, index) in weekStatus"
            :key="index"
            class="day-item"
            :class="{ checked: day.checked }"
          >
            <view class="day-dot" />
            <text class="day-text">{{ dayjs(day.date).format("dd") }}</text>
          </view>
        </view>
      </view>

      <!-- 警告卡片 -->
      <view v-if="missedDays > 0 && !isCheckedIn" class="warning-card">
        <text class="i-carbon-warning-alt warning-icon" />
        <view class="warning-content">
          <text class="warning-title">
            距离上次打卡已过 {{ missedDays }} 天
          </text>
          <text class="warning-desc">请尽快打卡，让你的紧急联系人放心</text>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.home-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  position: relative;
  overflow: hidden;
  padding-bottom: env(safe-area-inset-bottom);
}

.bg-decoration {
  position: absolute;
  width: 100%;
  height: 100%;
  overflow: hidden;

  .circle {
    position: absolute;
    border-radius: 50%;
    opacity: 0.1;
  }

  .circle-1 {
    width: 300rpx;
    height: 300rpx;
    background: #00ff88;
    top: -100rpx;
    right: -100rpx;
  }

  .circle-2 {
    width: 400rpx;
    height: 400rpx;
    background: #00d4aa;
    bottom: 200rpx;
    left: -200rpx;
  }

  .circle-3 {
    width: 200rpx;
    height: 200rpx;
    background: #00ffcc;
    top: 50%;
    right: -50rpx;
  }
}

.status-bar {
  padding: 100rpx 40rpx 40rpx;
  position: relative;
  z-index: 10;

  .date-time {
    display: flex;
    flex-direction: column;
    color: #fff;

    .time {
      font-size: 72rpx;
      font-weight: 300;
      letter-spacing: 4rpx;
    }

    .date {
      font-size: 28rpx;
      opacity: 0.7;
      margin-top: 8rpx;
    }
  }

  .warning-badge {
    display: flex;
    align-items: center;
    gap: 8rpx;
    background: rgba(255, 193, 7, 0.2);
    padding: 16rpx 24rpx;
    border-radius: 40rpx;
    margin-top: 24rpx;
    color: #ffc107;
    font-size: 26rpx;
  }
}

.main-content {
  padding: 0 40rpx;
  position: relative;
  z-index: 10;
}

.checkin-area {
  display: flex;
  justify-content: center;
  padding: 60rpx 0;
}

.checkin-btn {
  width: 400rpx;
  height: 400rpx;
  border-radius: 50%;
  background: linear-gradient(145deg, #00ff88, #00d4aa);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  box-shadow:
    0 20rpx 60rpx rgba(0, 255, 136, 0.3),
    inset 0 -10rpx 30rpx rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  cursor: pointer;

  &:active {
    transform: scale(0.95);
  }

  &.checked {
    background: linear-gradient(145deg, #4caf50, #45a049);
    box-shadow:
      0 10rpx 40rpx rgba(76, 175, 80, 0.3),
      inset 0 -10rpx 30rpx rgba(0, 0, 0, 0.1);
  }

  &.animating {
    animation: pulse 0.5s ease-in-out;
  }

  &.success {
    animation: success-bounce 0.6s ease-in-out;
  }
}

.btn-inner {
  text-align: center;
  color: #fff;
  z-index: 2;
}

.unchecked-content {
  display: flex;
  flex-direction: column;
  align-items: center;

  .btn-text {
    font-size: 56rpx;
    font-weight: 700;
    text-shadow: 0 4rpx 8rpx rgba(0, 0, 0, 0.2);
  }

  .btn-sub {
    font-size: 28rpx;
    opacity: 0.9;
    margin-top: 16rpx;
  }
}

.checked-content {
  display: flex;
  flex-direction: column;
  align-items: center;

  .checked-icon {
    font-size: 100rpx;
    margin-bottom: 16rpx;
  }

  .checked-text {
    font-size: 32rpx;
    font-weight: 500;
  }
}

.ripple {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 2rpx solid rgba(0, 255, 136, 0.3);
  animation: ripple 3s infinite ease-out;
}

.ripple-1 {
  animation-delay: 0s;
}
.ripple-2 {
  animation-delay: 1s;
}
.ripple-3 {
  animation-delay: 2s;
}

@keyframes ripple {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  100% {
    transform: scale(2);
    opacity: 0;
  }
}

@keyframes pulse {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(0.9);
  }
}

@keyframes success-bounce {
  0% {
    transform: scale(1);
  }
  30% {
    transform: scale(1.1);
  }
  50% {
    transform: scale(0.95);
  }
  70% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
}

.stats-area {
  display: flex;
  gap: 24rpx;
  margin-top: 40rpx;
}

.stat-card {
  flex: 1;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 24rpx;
  padding: 32rpx;
  display: flex;
  align-items: center;
  gap: 24rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.1);

  .stat-icon {
    font-size: 48rpx;
    color: #00ff88;
  }

  .stat-info {
    display: flex;
    flex-direction: column;

    .stat-value {
      font-size: 48rpx;
      font-weight: 700;
      color: #fff;
    }

    .stat-label {
      font-size: 24rpx;
      color: rgba(255, 255, 255, 0.7);
      margin-top: 4rpx;
    }
  }
}

.week-status {
  margin-top: 48rpx;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 24rpx;
  padding: 32rpx;

  .week-title {
    font-size: 28rpx;
    color: rgba(255, 255, 255, 0.7);
    margin-bottom: 24rpx;
  }

  .week-days {
    display: flex;
    justify-content: space-between;
  }

  .day-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12rpx;

    .day-dot {
      width: 40rpx;
      height: 40rpx;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.2);
      transition: all 0.3s ease;
    }

    .day-text {
      font-size: 22rpx;
      color: rgba(255, 255, 255, 0.5);
    }

    &.checked {
      .day-dot {
        background: linear-gradient(145deg, #00ff88, #00d4aa);
        box-shadow: 0 4rpx 12rpx rgba(0, 255, 136, 0.4);
      }

      .day-text {
        color: #00ff88;
      }
    }
  }
}

.warning-card {
  margin-top: 40rpx;
  background: rgba(255, 152, 0, 0.1);
  border: 1rpx solid rgba(255, 152, 0, 0.3);
  border-radius: 24rpx;
  padding: 32rpx;
  display: flex;
  align-items: center;
  gap: 24rpx;

  .warning-icon {
    font-size: 56rpx;
    color: #ff9800;
  }

  .warning-content {
    flex: 1;

    .warning-title {
      font-size: 30rpx;
      color: #ff9800;
      font-weight: 600;
    }

    .warning-desc {
      font-size: 24rpx;
      color: rgba(255, 152, 0, 0.8);
      margin-top: 8rpx;
    }
  }
}
</style>
