const app = getApp();

Page({
  data: {
    storeInfo: {},
    editPhone: '',
    editHours: '',
    editWifiName: '',
    editWifiPassword: '',
  },

  onShow() {
    const storeInfo = wx.getStorageSync('storeInfo') || this.getDefaultStoreInfo();
    this.setData({
      storeInfo,
      editPhone: storeInfo.phone || '',
      editHours: storeInfo.businessHours || '',
      editWifiName: storeInfo.wifiName || '',
      editWifiPassword: storeInfo.wifiPassword || '',
    });
  },

  getDefaultStoreInfo() {
    return {
      phone: '138-1234-5678',
      businessHours: '10:00 - 21:00',
      wifiName: 'YueYu-WiFi',
      wifiPassword: 'yueyu123456',
    };
  },

  goBack() {
    wx.navigateBack();
  },

  onPhoneInput(e) {
    this.setData({ editPhone: e.detail.value });
  },

  onHoursInput(e) {
    this.setData({ editHours: e.detail.value });
  },

  onWifiNameInput(e) {
    this.setData({ editWifiName: e.detail.value });
  },

  onWifiPasswordInput(e) {
    this.setData({ editWifiPassword: e.detail.value });
  },

  saveSettings() {
    const { editPhone, editHours, editWifiName, editWifiPassword, storeInfo } = this.data;

    if (!editPhone || !editHours) {
      wx.showToast({ title: '请填写必填项', icon: 'none' });
      return;
    }

    const updatedStoreInfo = {
      ...storeInfo,
      phone: editPhone,
      businessHours: editHours,
      wifiName: editWifiName || storeInfo.wifiName || 'YueYu-WiFi',
      wifiPassword: editWifiPassword || storeInfo.wifiPassword || 'yueyu123456',
    };

    wx.setStorageSync('storeInfo', updatedStoreInfo);

    wx.showToast({ title: '保存成功', icon: 'success' });

    setTimeout(() => {
      wx.navigateBack();
    }, 1500);
  },
});