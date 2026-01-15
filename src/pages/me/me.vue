<script lang="ts" setup>
import { useCheckinStore, useContactsStore } from '@/store'

defineOptions({
  name: 'Me',
})
definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '设置',
  },
})

const checkinStore = useCheckinStore()
const contactsStore = useContactsStore()

// 统计数据
const totalDays = computed(() => checkinStore.totalDays)
const streak = computed(() => checkinStore.streak)
const contactCount = computed(() => contactsStore.contactCount)

// 菜单项
const menuItems = [
  {
    icon: 'i-carbon-calendar',
    title: '打卡日历',
    desc: '查看历史打卡记录',
    route: '/pages/calendar/calendar',
  },
  {
    icon: 'i-carbon-user-multiple',
    title: '紧急联系人',
    desc: '管理您的紧急联系人',
    route: '/pages/contacts/contacts',
  },
  {
    icon: 'i-carbon-notification',
    title: '通知设置',
    desc: `${contactsStore.notifyAfterDays}天未打卡后通知`,
    route: '/pages/contacts/contacts',
  },
]

// 跳转
function navigateTo(route: string) {
  uni.navigateTo({ url: route })
}

// 重置数据
function resetData() {
  uni.showModal({
    title: '重置数据',
    content: '确定要清除所有打卡记录和联系人数据吗？此操作不可恢复！',
    confirmColor: '#ff5252',
    success: (res) => {
      if (res.confirm) {
        checkinStore.clearRecords()
        contactsStore.clearContacts()
        uni.showToast({ title: '数据已重置', icon: 'success' })
      }
    },
  })
}

// 关于应用
function showAbout() {
  uni.showModal({
    title: '关于「还活着」',
    content:
      '版本 1.0.0\n\n灵感来自"死了么"App，为独居人群设计的安全打卡应用。\n\n每日打卡，让关心你的人放心。',
    showCancel: false,
    confirmText: '我知道了',
  })
}
</script>

<template>
  <view class="me-container">
    <!-- 顶部用户卡片 -->
    <view class="user-card">
      <view class="avatar">
        <text class="i-carbon-user-avatar-filled" />
      </view>
      <view class="user-info">
        <text class="username">还活着用户</text>
        <text class="user-desc">每日打卡，让关心你的人放心</text>
      </view>
    </view>

    <!-- 统计卡片 -->
    <view class="stats-grid">
      <view class="stat-item">
        <text class="stat-value">{{ totalDays }}</text>
        <text class="stat-label">累计打卡</text>
      </view>
      <view class="stat-divider" />
      <view class="stat-item">
        <text class="stat-value">{{ streak }}</text>
        <text class="stat-label">连续天数</text>
      </view>
      <view class="stat-divider" />
      <view class="stat-item">
        <text class="stat-value">{{ contactCount }}</text>
        <text class="stat-label">紧急联系人</text>
      </view>
    </view>

    <!-- 功能菜单 -->
    <view class="menu-section">
      <view
        v-for="(item, index) in menuItems"
        :key="index"
        class="menu-item"
        @click="navigateTo(item.route)"
      >
        <view class="menu-icon">
          <text :class="item.icon" />
        </view>
        <view class="menu-content">
          <text class="menu-title">{{ item.title }}</text>
          <text class="menu-desc">{{ item.desc }}</text>
        </view>
        <text class="i-carbon-chevron-right menu-arrow" />
      </view>
    </view>

    <!-- 其他操作 -->
    <view class="action-section">
      <view class="action-item" @click="showAbout">
        <text class="i-carbon-information action-icon" />
        <text class="action-text">关于应用</text>
      </view>
      <view class="action-item danger" @click="resetData">
        <text class="i-carbon-reset action-icon" />
        <text class="action-text">重置所有数据</text>
      </view>
    </view>

    <!-- 底部版权 -->
    <view class="footer">
      <text>还活着 v1.0.0</text>
      <text class="footer-copy">Inspired by 死了么 App</text>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.me-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  padding-bottom: calc(env(safe-area-inset-bottom) + 120rpx);
}

.user-card {
  padding: 100rpx 40rpx 60rpx;
  display: flex;
  align-items: center;
  gap: 32rpx;

  .avatar {
    width: 140rpx;
    height: 140rpx;
    border-radius: 50%;
    background: linear-gradient(145deg, #00ff88, #00d4aa);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 80rpx;
    color: #fff;
    box-shadow: 0 16rpx 40rpx rgba(0, 255, 136, 0.3);
  }

  .user-info {
    flex: 1;

    .username {
      display: block;
      font-size: 40rpx;
      font-weight: 700;
      color: #fff;
    }

    .user-desc {
      display: block;
      font-size: 26rpx;
      color: rgba(255, 255, 255, 0.6);
      margin-top: 12rpx;
    }
  }
}

.stats-grid {
  margin: 0 32rpx;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border-radius: 24rpx;
  padding: 32rpx 0;
  display: flex;
  align-items: center;
  border: 1rpx solid rgba(255, 255, 255, 0.1);

  .stat-item {
    flex: 1;
    text-align: center;

    .stat-value {
      display: block;
      font-size: 52rpx;
      font-weight: 700;
      color: #00ff88;
    }

    .stat-label {
      display: block;
      font-size: 24rpx;
      color: rgba(255, 255, 255, 0.6);
      margin-top: 8rpx;
    }
  }

  .stat-divider {
    width: 1rpx;
    height: 60rpx;
    background: rgba(255, 255, 255, 0.1);
  }
}

.menu-section {
  margin: 40rpx 32rpx;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 24rpx;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 32rpx;
  border-bottom: 1rpx solid rgba(255, 255, 255, 0.05);

  &:last-child {
    border-bottom: none;
  }

  &:active {
    background: rgba(255, 255, 255, 0.05);
  }

  .menu-icon {
    width: 72rpx;
    height: 72rpx;
    border-radius: 16rpx;
    background: rgba(0, 255, 136, 0.15);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 36rpx;
    color: #00ff88;
  }

  .menu-content {
    flex: 1;
    margin-left: 24rpx;

    .menu-title {
      display: block;
      font-size: 30rpx;
      color: #fff;
      font-weight: 500;
    }

    .menu-desc {
      display: block;
      font-size: 24rpx;
      color: rgba(255, 255, 255, 0.5);
      margin-top: 6rpx;
    }
  }

  .menu-arrow {
    color: rgba(255, 255, 255, 0.3);
    font-size: 32rpx;
  }
}

.action-section {
  margin: 40rpx 32rpx;

  .action-item {
    display: flex;
    align-items: center;
    gap: 20rpx;
    padding: 28rpx 32rpx;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 20rpx;
    margin-bottom: 16rpx;

    &:active {
      background: rgba(255, 255, 255, 0.08);
    }

    &.danger {
      background: rgba(255, 82, 82, 0.1);

      .action-icon,
      .action-text {
        color: #ff5252;
      }
    }

    .action-icon {
      font-size: 40rpx;
      color: rgba(255, 255, 255, 0.7);
    }

    .action-text {
      font-size: 28rpx;
      color: rgba(255, 255, 255, 0.7);
    }
  }
}

.footer {
  text-align: center;
  padding: 40rpx;

  text {
    display: block;
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.3);
  }

  .footer-copy {
    margin-top: 8rpx;
    font-size: 22rpx;
  }
}
</style>
