Page({
  data: {
    reservationId: '',
    seatName: '',
    date: '',
    payType: '',
  },

  onLoad(options) {
    const reservationId = options.reservationId || '';
    const seatName = options.seatName ? decodeURIComponent(options.seatName) : '';
    const date = options.date ? decodeURIComponent(options.date) : '';
    const payType = options.payType || '';

    this.setData({ reservationId, seatName, date, payType });
  },

  goToOrders() {
    wx.redirectTo({ url: '/pages/orderRecords/orderRecords' });
  },

  goToHome() {
    wx.switchTab({ url: '/pages/index/index' });
  },
});
