<script lang="ts" setup>
import type { EmergencyContact } from '@/store/contacts'
import { useContactsStore } from '@/store'

defineOptions({
  name: 'Contacts',
})
definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '紧急联系人',
  },
})

const contactsStore = useContactsStore()
const contacts = computed(() => contactsStore.contacts)
const notifyDays = computed(() => contactsStore.notifyAfterDays)

// 表单状态
const showForm = ref(false)
const editingContact = ref<EmergencyContact | null>(null)
const formData = ref({
  name: '',
  email: '',
  phone: '',
  relationship: '家人',
})

const relationshipOptions = ['家人', '朋友', '同事', '邻居', '其他']

// 打开添加表单
function openAddForm() {
  editingContact.value = null
  formData.value = {
    name: '',
    email: '',
    phone: '',
    relationship: '家人',
  }
  showForm.value = true
}

// 打开编辑表单
function openEditForm(contact: EmergencyContact) {
  editingContact.value = contact
  formData.value = {
    name: contact.name,
    email: contact.email,
    phone: contact.phone || '',
    relationship: contact.relationship,
  }
  showForm.value = true
}

// 保存联系人
function saveContact() {
  // 验证表单
  if (!formData.value.name.trim()) {
    uni.showToast({ title: '请输入姓名', icon: 'none' })
    return
  }
  if (!formData.value.email.trim()) {
    uni.showToast({ title: '请输入邮箱', icon: 'none' })
    return
  }
  // 简单邮箱格式验证
  const emailRegex = /^[^\s@]+@[^\s@][^\s.@]*\.[^\s@]+$/
  if (!emailRegex.test(formData.value.email)) {
    uni.showToast({ title: '邮箱格式不正确', icon: 'none' })
    return
  }

  if (editingContact.value) {
    // 更新联系人
    contactsStore.updateContact(editingContact.value.id, {
      name: formData.value.name.trim(),
      email: formData.value.email.trim(),
      phone: formData.value.phone.trim() || undefined,
      relationship: formData.value.relationship,
    })
    uni.showToast({ title: '更新成功', icon: 'success' })
  }
  else {
    // 添加联系人
    contactsStore.addContact({
      name: formData.value.name.trim(),
      email: formData.value.email.trim(),
      phone: formData.value.phone.trim() || undefined,
      relationship: formData.value.relationship,
    })
    uni.showToast({ title: '添加成功', icon: 'success' })
  }

  showForm.value = false
}

// 删除联系人
function deleteContact(contact: EmergencyContact) {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除联系人"${contact.name}"吗？`,
    success: (res) => {
      if (res.confirm) {
        contactsStore.removeContact(contact.id)
        uni.showToast({ title: '已删除', icon: 'success' })
      }
    },
  })
}

// 设置通知天数
function handleNotifyDaysChange(days: number) {
  contactsStore.setNotifyDays(days)
}

// 返回
function goBack() {
  uni.navigateBack()
}
</script>

<template>
  <view class="contacts-container">
    <!-- 顶部导航 -->
    <view class="nav-bar">
      <view class="nav-back" @click="goBack">
        <text class="i-carbon-arrow-left" />
      </view>
      <text class="nav-title">紧急联系人</text>
      <view class="nav-add" @click="openAddForm">
        <text class="i-carbon-add" />
      </view>
    </view>

    <!-- 说明卡片 -->
    <view class="info-card">
      <text class="i-carbon-information info-icon" />
      <view class="info-content">
        <text class="info-title">什么是紧急联系人？</text>
        <text class="info-desc">
          当您连续多天未打卡时，系统将自动通知您的紧急联系人，确保他们能及时了解您的状况。
        </text>
      </view>
    </view>

    <!-- 通知设置 -->
    <view class="setting-section">
      <text class="section-title">通知设置</text>
      <view class="notify-setting">
        <text class="setting-label">几天未打卡后通知联系人</text>
        <view class="notify-options">
          <view
            v-for="days in [1, 2, 3]"
            :key="days"
            class="option-item"
            :class="{ active: notifyDays === days }"
            @click="handleNotifyDaysChange(days)"
          >
            {{ days }}天
          </view>
        </view>
      </view>
    </view>

    <!-- 联系人列表 -->
    <view class="contacts-section">
      <text class="section-title">联系人列表 ({{ contacts.length }})</text>

      <view v-if="contacts.length === 0" class="empty-state">
        <text class="i-carbon-user-multiple empty-icon" />
        <text class="empty-text">还没有添加紧急联系人</text>
        <view class="empty-btn" @click="openAddForm">
          <text class="i-carbon-add" />
          添加联系人
        </view>
      </view>

      <view v-else class="contact-list">
        <view
          v-for="contact in contacts"
          :key="contact.id"
          class="contact-card"
        >
          <view class="contact-avatar">
            <text class="i-carbon-user-avatar" />
          </view>
          <view class="contact-info">
            <view class="contact-header">
              <text class="contact-name">{{ contact.name }}</text>
              <text class="contact-relation">{{ contact.relationship }}</text>
            </view>
            <text class="contact-email">{{ contact.email }}</text>
            <text v-if="contact.phone" class="contact-phone">
              {{
                contact.phone
              }}
            </text>
          </view>
          <view class="contact-actions">
            <view class="action-btn edit" @click="openEditForm(contact)">
              <text class="i-carbon-edit" />
            </view>
            <view class="action-btn delete" @click="deleteContact(contact)">
              <text class="i-carbon-trash-can" />
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 添加/编辑表单弹窗 -->
    <view v-if="showForm" class="form-overlay" @click.self="showForm = false">
      <view class="form-popup">
        <view class="form-header">
          <text class="form-title">
            {{
              editingContact ? "编辑联系人" : "添加联系人"
            }}
          </text>
          <view class="form-close" @click="showForm = false">
            <text class="i-carbon-close" />
          </view>
        </view>

        <view class="form-body">
          <view class="form-item">
            <text class="form-label">姓名 *</text>
            <input
              v-model="formData.name"
              class="form-input"
              placeholder="请输入联系人姓名"
              placeholder-class="placeholder"
            >
          </view>

          <view class="form-item">
            <text class="form-label">邮箱 *</text>
            <input
              v-model="formData.email"
              class="form-input"
              type="text"
              placeholder="请输入邮箱地址"
              placeholder-class="placeholder"
            >
          </view>

          <view class="form-item">
            <text class="form-label">手机号 (选填)</text>
            <input
              v-model="formData.phone"
              class="form-input"
              type="number"
              placeholder="请输入手机号"
              placeholder-class="placeholder"
            >
          </view>

          <view class="form-item">
            <text class="form-label">关系</text>
            <view class="relation-options">
              <view
                v-for="rel in relationshipOptions"
                :key="rel"
                class="relation-item"
                :class="{ active: formData.relationship === rel }"
                @click="formData.relationship = rel"
              >
                {{ rel }}
              </view>
            </view>
          </view>
        </view>

        <view class="form-footer">
          <view class="btn-cancel" @click="showForm = false">
            取消
          </view>
          <view class="btn-save" @click="saveContact">
            保存
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.contacts-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  padding-bottom: calc(env(safe-area-inset-bottom) + 40rpx);
}

.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 80rpx 32rpx 32rpx;

  .nav-back,
  .nav-add {
    width: 64rpx;
    height: 64rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: 40rpx;

    &:active {
      opacity: 0.7;
    }
  }

  .nav-add {
    background: rgba(0, 255, 136, 0.2);
    border-radius: 50%;
    color: #00ff88;
  }

  .nav-title {
    font-size: 36rpx;
    font-weight: 600;
    color: #fff;
  }
}

.info-card {
  margin: 0 32rpx 32rpx;
  background: rgba(0, 150, 255, 0.1);
  border: 1rpx solid rgba(0, 150, 255, 0.3);
  border-radius: 20rpx;
  padding: 28rpx;
  display: flex;
  gap: 20rpx;

  .info-icon {
    font-size: 44rpx;
    color: #00bcd4;
  }

  .info-content {
    flex: 1;

    .info-title {
      font-size: 28rpx;
      color: #00bcd4;
      font-weight: 600;
    }

    .info-desc {
      font-size: 24rpx;
      color: rgba(0, 188, 212, 0.8);
      margin-top: 8rpx;
      line-height: 1.5;
    }
  }
}

.setting-section,
.contacts-section {
  margin: 0 32rpx 32rpx;
}

.section-title {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 20rpx;
  display: block;
}

.notify-setting {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 20rpx;
  padding: 28rpx;

  .setting-label {
    font-size: 28rpx;
    color: #fff;
    margin-bottom: 20rpx;
    display: block;
  }

  .notify-options {
    display: flex;
    gap: 16rpx;

    .option-item {
      flex: 1;
      padding: 20rpx;
      text-align: center;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 16rpx;
      font-size: 26rpx;
      color: rgba(255, 255, 255, 0.7);
      transition: all 0.2s ease;

      &.active {
        background: linear-gradient(145deg, #00ff88, #00d4aa);
        color: #fff;
        font-weight: 600;
      }
    }
  }
}

.empty-state {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 20rpx;
  padding: 80rpx 40rpx;
  text-align: center;

  .empty-icon {
    font-size: 100rpx;
    color: rgba(255, 255, 255, 0.3);
  }

  .empty-text {
    display: block;
    font-size: 28rpx;
    color: rgba(255, 255, 255, 0.5);
    margin-top: 24rpx;
  }

  .empty-btn {
    display: inline-flex;
    align-items: center;
    gap: 12rpx;
    margin-top: 32rpx;
    padding: 20rpx 40rpx;
    background: linear-gradient(145deg, #00ff88, #00d4aa);
    border-radius: 40rpx;
    font-size: 28rpx;
    color: #fff;
  }
}

.contact-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.contact-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 20rpx;
  padding: 28rpx;
  display: flex;
  align-items: center;
  gap: 24rpx;

  .contact-avatar {
    width: 88rpx;
    height: 88rpx;
    border-radius: 50%;
    background: linear-gradient(145deg, #00ff88, #00d4aa);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 44rpx;
    color: #fff;
  }

  .contact-info {
    flex: 1;

    .contact-header {
      display: flex;
      align-items: center;
      gap: 16rpx;

      .contact-name {
        font-size: 32rpx;
        color: #fff;
        font-weight: 600;
      }

      .contact-relation {
        font-size: 22rpx;
        color: #00ff88;
        background: rgba(0, 255, 136, 0.2);
        padding: 4rpx 16rpx;
        border-radius: 20rpx;
      }
    }

    .contact-email,
    .contact-phone {
      display: block;
      font-size: 24rpx;
      color: rgba(255, 255, 255, 0.6);
      margin-top: 8rpx;
    }
  }

  .contact-actions {
    display: flex;
    gap: 16rpx;

    .action-btn {
      width: 64rpx;
      height: 64rpx;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 32rpx;

      &.edit {
        background: rgba(0, 150, 255, 0.2);
        color: #00bcd4;
      }

      &.delete {
        background: rgba(255, 82, 82, 0.2);
        color: #ff5252;
      }
    }
  }
}

.form-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: flex-end;
  z-index: 1000;
}

.form-popup {
  width: 100%;
  background: #1a1a2e;
  border-radius: 40rpx 40rpx 0 0;
  padding: 32rpx;
  padding-bottom: calc(env(safe-area-inset-bottom) + 32rpx);
}

.form-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 40rpx;

  .form-title {
    font-size: 36rpx;
    color: #fff;
    font-weight: 600;
  }

  .form-close {
    width: 64rpx;
    height: 64rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    color: rgba(255, 255, 255, 0.6);
    font-size: 36rpx;
  }
}

.form-body {
  .form-item {
    margin-bottom: 28rpx;

    .form-label {
      font-size: 26rpx;
      color: rgba(255, 255, 255, 0.7);
      margin-bottom: 12rpx;
      display: block;
    }

    .form-input {
      width: 100%;
      background: rgba(255, 255, 255, 0.1);
      border: 1rpx solid rgba(255, 255, 255, 0.1);
      border-radius: 16rpx;
      padding: 24rpx;
      font-size: 30rpx;
      color: #fff;
    }

    .relation-options {
      display: flex;
      flex-wrap: wrap;
      gap: 16rpx;

      .relation-item {
        padding: 16rpx 28rpx;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 30rpx;
        font-size: 26rpx;
        color: rgba(255, 255, 255, 0.7);

        &.active {
          background: linear-gradient(145deg, #00ff88, #00d4aa);
          color: #fff;
        }
      }
    }
  }
}

.placeholder {
  color: rgba(255, 255, 255, 0.3);
}

.form-footer {
  display: flex;
  gap: 24rpx;
  margin-top: 40rpx;

  .btn-cancel,
  .btn-save {
    flex: 1;
    padding: 28rpx;
    text-align: center;
    border-radius: 20rpx;
    font-size: 30rpx;
    font-weight: 500;
  }

  .btn-cancel {
    background: rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.7);
  }

  .btn-save {
    background: linear-gradient(145deg, #00ff88, #00d4aa);
    color: #fff;
  }
}
</style>
