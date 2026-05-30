App({
  globalData: {
    isLoggedIn: false,
    userInfo: null,
  },

  onLaunch() {
    wx.cloud.init({
      env: 'cloud1-d1gy3noso9cdb2943',
      traceUser: true,
    });
    this.checkLogin();
  },

  checkLogin() {
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo && userInfo.nickName) {
      this.globalData.isLoggedIn = true;
      this.globalData.userInfo = userInfo;
    } else {
      this.globalData.isLoggedIn = false;
      this.globalData.userInfo = null;
    }
  },

  setLogin(userInfo) {
    wx.setStorageSync('userInfo', userInfo);
    this.globalData.isLoggedIn = true;
    this.globalData.userInfo = userInfo;
  },

  logout() {
    wx.removeStorageSync('userInfo');
    wx.removeStorageSync('isMerchantMode');
    this.globalData.isLoggedIn = false;
    this.globalData.userInfo = null;
  },
});
