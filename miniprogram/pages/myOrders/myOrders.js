const app = getApp();

Page({
  data: {
    isLoggedIn: false,
    userInfo: {},
    userInfoFirstChar: '👤',
    isMerchantMode: false,
    showCustomerServiceModal: false,
    showWifiModal: false,
    showLogoutModal: false,
    storeInfo: {},
  },

  onShow() {
    const userInfo = wx.getStorageSync('userInfo');
    const isMerchantMode = wx.getStorageSync('isMerchantMode') || false;
    const storeInfo = wx.getStorageSync('storeInfo') || this.getDefaultStoreInfo();

    let firstChar = '👤';
    if (userInfo && userInfo.nickName) {
      firstChar = userInfo.nickName.charAt(0);
    }

    this.setData({
      isLoggedIn: !!userInfo && !!userInfo.nickName,
      userInfo: userInfo || {},
      userInfoFirstChar: firstChar,
      isMerchantMode,
      storeInfo,
    });
  },

  getDefaultStoreInfo() {
    return {
      phone: '138-1234-5678',
      address: '北京市朝阳区xxx街道xxx号',
      businessHours: '10:00 - 21:00',
      wifiName: 'YueYu-WiFi',
      wifiPassword: 'yueyu123456',
    };
  },

  login() {
    wx.getUserProfile({
      desc: '用于登录和查看订单',
      success: (res) => {
        app.setLogin(res.userInfo);
        let firstChar = '👤';
        if (res.userInfo.nickName) {
          firstChar = res.userInfo.nickName.charAt(0);
        }
        this.setData({
          isLoggedIn: true,
          userInfo: res.userInfo,
          userInfoFirstChar: firstChar,
        });
        wx.showToast({ title: '登录成功', icon: 'success' });
      },
      fail: () => {
        wx.showToast({ title: '登录失败', icon: 'none' });
      },
    });
  },

  logout() {
    app.logout();
    this.setData({
      isLoggedIn: false,
      userInfo: {},
      userInfoFirstChar: '👤',
      isMerchantMode: false,
      showLogoutModal: false,
    });
    wx.showToast({ title: '已退出登录', icon: 'success' });
  },

  goToOrderRecords() {
    if (!this.data.isLoggedIn) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: '/pages/orderRecords/orderRecords' });
  },

  showCustomerService() {
    this.setData({ showCustomerServiceModal: true });
  },

  closeCustomerService() {
    this.setData({ showCustomerServiceModal: false });
  },

  copyPhone() {
    wx.setClipboardData({
      data: this.data.storeInfo.phone,
      success: () => {
        wx.showToast({ title: '已复制', icon: 'success' });
      },
    });
  },

  showWifi() {
    this.setData({ showWifiModal: true });
  },

  closeWifi() {
    this.setData({ showWifiModal: false });
  },

  copyWifiPassword() {
    wx.setClipboardData({
      data: this.data.storeInfo.wifiPassword || 'yueyu123456',
      success: () => {
        wx.showToast({ title: '已复制', icon: 'success' });
      },
    });
  },

  showLogoutConfirm() {
    this.setData({ showLogoutModal: true });
  },

  closeLogoutConfirm() {
    this.setData({ showLogoutModal: false });
  },

  goToStoreSettings() {
    wx.navigateTo({
      url: '/pages/storeSettings/storeSettings',
    });
  },

  exitMerchantMode() {
    wx.setStorageSync('isMerchantMode', false);
    this.setData({ isMerchantMode: false });
    wx.showToast({ title: '已退出商家模式', icon: 'success' });
  },

  goToReservationList() {
    wx.navigateTo({
      url: '/pages/reservationList/reservationList',
    });
  },

  goToSeatManagement() {
    wx.navigateTo({
      url: '/pages/booking/booking?mode=merchant',
    });
  },
});
