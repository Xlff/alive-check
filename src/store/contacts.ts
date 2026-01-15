import { defineStore } from 'pinia'

export interface EmergencyContact {
  id: string
  name: string
  email: string
  phone?: string
  relationship: string // 关系：家人、朋友、同事等
  createdAt: number
}

export interface ContactsState {
  contacts: EmergencyContact[]
  notifyAfterDays: number // 几天未打卡后通知联系人
  lastNotifyDate: string | null // 上次通知日期
}

export const useContactsStore = defineStore('contacts', {
  state: (): ContactsState => ({
    contacts: [],
    notifyAfterDays: 2, // 默认2天未打卡后通知
    lastNotifyDate: null,
  }),

  getters: {
    hasContacts: state => state.contacts.length > 0,
    contactCount: state => state.contacts.length,
    primaryContact: state => state.contacts[0] || null,
  },

  actions: {
    // 添加紧急联系人
    addContact(contact: Omit<EmergencyContact, 'id' | 'createdAt'>) {
      const newContact: EmergencyContact = {
        ...contact,
        id: Date.now().toString(),
        createdAt: Date.now(),
      }
      this.contacts.push(newContact)
      return newContact
    },

    // 更新紧急联系人
    updateContact(
      id: string,
      updates: Partial<Omit<EmergencyContact, 'id' | 'createdAt'>>,
    ) {
      const index = this.contacts.findIndex(c => c.id === id)
      if (index !== -1) {
        this.contacts[index] = { ...this.contacts[index], ...updates }
        return true
      }
      return false
    },

    // 删除紧急联系人
    removeContact(id: string) {
      const index = this.contacts.findIndex(c => c.id === id)
      if (index !== -1) {
        this.contacts.splice(index, 1)
        return true
      }
      return false
    },

    // 设置多少天未打卡后通知
    setNotifyDays(days: number) {
      this.notifyAfterDays = Math.max(1, Math.min(7, days))
    },

    // 获取联系人详情
    getContactById(id: string): EmergencyContact | undefined {
      return this.contacts.find(c => c.id === id)
    },

    // 清空所有联系人
    clearContacts() {
      this.contacts = []
    },
  },

  persist: true, // 持久化存储
})
