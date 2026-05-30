const DAY_MS = 24 * 60 * 60 * 1000;

Page({
  data: {
    isLoggedIn: false,
    password: '',
    reservations: [],
    loading: false,
    selectedDate: '',
    dateList: [],
  },

  onLoad() {
    const staffAuth = wx.getStorageSync('staffAuth');
    if (staffAuth && staffAuth.expireTime > Date.now()) {
      this.setData({ isLoggedIn: true });
      this.initDateList();
    }
    // 已登录则预加载，否则等密码验证
    if (this.data.isLoggedIn) {
      this.initDateList();
    }
  },

  initDateList() {
    const today = new Date();
    const list = [];
    for (let i = -7; i <= 0; i++) {
      const d = new Date(today.getTime() + i * DAY_MS);
      const month = d.getMonth() + 1;
      const day = d.getDate();
      list.push({
        value: `${d.getFullYear()}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        label: `${month}/${day}`,
      });
    }
    const todayStr = list[list.length - 1].value;
    this.setData({ dateList: list, selectedDate: todayStr });
    if (this.data.isLoggedIn) {
      this.loadReservations(todayStr);
    }
  },

  onPasswordInput(e) {
    this.setData({ password: e.detail.value });
  },

  login() {
    const pwd = this.data.password;
    if (!pwd || pwd.length !== 6) {
      wx.showToast({ title: '请输入6位管理密码', icon: 'none' });
      return;
    }
    wx.cloud.callFunction({
      name: 'staffLogin',
      data: { password: pwd },
    }).then((res) => {
      if (res.result && res.result.success) {
        wx.setStorageSync('staffAuth', {
          token: res.result.token,
          expireTime: Date.now() + 2 * 60 * 60 * 1000,
        });
        this.setData({ isLoggedIn: true });
        this.initDateList();
      } else {
        wx.showToast({ title: res.result?.errMsg || '密码错误', icon: 'none' });
      }
    }).catch(() => {
      wx.showToast({ title: '验证失败', icon: 'none' });
    });
  },

  selectDate(e) {
    const date = e.currentTarget.dataset.date;
    this.setData({ selectedDate: date });
    this.loadReservations(date);
  },

  loadReservations(date) {
    this.setData({ loading: true });
    wx.cloud.callFunction({
      name: 'getAllReservations',
      data: {},
    }).then((res) => {
      if (res.result && res.result.code === 0) {
        const all = res.result.data || [];
        const filtered = all.filter((r) => {
          return r.date === date
            && r.payType === 'groupon'
            && r.verifyStatus === '待核销';
        }).map((r) => {
          const seats = r.seats || [{ seatId: r.seatId, seatName: r.seatName }];
          return {
            ...r,
            seatDisplay: seats.map((s) => s.seatName + '（' + s.seatId + '）').join('、'),
          };
        });
        this.setData({ reservations: filtered, loading: false });
      } else {
        this.setData({ reservations: [], loading: false });
      }
    }).catch(() => {
      this.setData({ loading: false });
      wx.showToast({ title: '加载失败', icon: 'none' });
    });
  },

  verifyCoupon(e) {
    const reservationId = e.currentTarget.dataset.id;
    const item = this.data.reservations.find((r) => r.reservationId === reservationId);
    const code = item ? item.couponCode : '';

    wx.showModal({
      title: '确认核销',
      content: `确认核销券码 ${code}？`,
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '核销中...', mask: true });
          wx.cloud.callFunction({
            name: 'staffVerifyCoupon',
            data: { reservationId },
          }).then((res) => {
            wx.hideLoading();
            if (res.result && res.result.success) {
              wx.showToast({ title: '核销成功', icon: 'success' });
              this.loadReservations(this.data.selectedDate);
            } else {
              wx.showToast({ title: res.result?.errMsg || '核销失败', icon: 'none' });
            }
          }).catch(() => {
            wx.hideLoading();
            wx.showToast({ title: '操作失败', icon: 'none' });
          });
        }
      },
    });
  },
});
