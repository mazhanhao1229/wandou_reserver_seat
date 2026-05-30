const app = getApp();

Page({
  data: {
    currentDate: '',
    storeInfo: {
      name: '豌豆手作',
      address: '西安小寨国际贸易中心711室',
      businessHours: '10:00 - 21:00',
      phone: '138-1234-5678',
    },
    businessClickCount: 0,
    lastClickTime: 0,
    showLoginModal: false,
    isLoggedIn: false,
  },

  onLoad() {
    this.initCurrentDate();
  },

  onShow() {
    const storeInfo = wx.getStorageSync('storeInfo') || this.data.storeInfo;
    storeInfo.address = '西安小寨国际贸易中心711室';
    const isLoggedIn = app.globalData.isLoggedIn;
    this.setData({ storeInfo, isLoggedIn });

    if (!isLoggedIn) {
      this.setData({ showLoginModal: true });
    }
  },

  initCurrentDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const weekDay = weekDays[now.getDay()];

    this.setData({
      currentDate: `${year}年${month}月${day}日 ${weekDay}`,
    });
  },

  login() {
    wx.getUserProfile({
      desc: '用于登录和查看订单',
      success: (res) => {
        app.setLogin(res.userInfo);
        this.setData({
          isLoggedIn: true,
          showLoginModal: false,
        });
        wx.showToast({ title: '登录成功', icon: 'success' });
      },
      fail: () => {
        wx.showToast({ title: '登录失败', icon: 'none' });
      },
    });
  },

  closeLoginModal() {
    this.setData({ showLoginModal: false });
  },

  goToBooking() {
    if (!app.globalData.isLoggedIn) {
      this.setData({ showLoginModal: true });
      return;
    }
    wx.navigateTo({
      url: '/pages/booking/booking',
    });
  },

  onBusinessHoursClick() {
    const now = Date.now();
    const lastClick = this.data.lastClickTime;
    let count = this.data.businessClickCount;

    if (now - lastClick < 1000) {
      count++;
    } else {
      count = 1;
    }

    this.setData({
      businessClickCount: count,
      lastClickTime: now,
    });

    if (count === 5) {
      wx.showModal({
        title: '商家模式',
        content: '请输入商家密码',
        editable: true,
        placeholderText: '请输入密码',
        success: (res) => {
          if (res.confirm) {
            if (res.content === 'ma1229') {
              wx.setStorageSync('isMerchantMode', true);
              wx.showToast({ title: '已进入商家模式', icon: 'success' });
            } else {
              wx.showToast({ title: '密码错误，请重试', icon: 'none' });
            }
          }
        },
      });
      this.setData({ businessClickCount: 0 });
    }
  },

  callStore() {
    wx.makePhoneCall({
      phoneNumber: this.data.storeInfo.phone,
    });
  },

  navigateToAddress() {
    wx.openLocation({
      latitude: 34.2220,
      longitude: 108.9474,
      name: '豌豆手作',
      address: '西安小寨国际贸易中心711室',
      scale: 18,
    });
  },
});
