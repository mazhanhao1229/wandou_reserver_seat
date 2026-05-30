Page({
  data: {
    seatId: '',
    seatName: '',
    date: '',
    time: '',
    amount: '19.9',
    orderNo: '',
    isPaying: false,
  },

  onLoad(options) {
    const seatId = options && options.seatId ? decodeURIComponent(options.seatId) : '';
    const seatName = options && options.seatName ? decodeURIComponent(options.seatName) : seatId;
    const date = options && options.date ? decodeURIComponent(options.date) : '';

    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const time = `${hours}:${minutes}`;

    const orderNo = `DD${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getTime()).slice(-6)}`;

    this.setData({
      seatId,
      seatName,
      date,
      time,
      orderNo,
    });
  },

  confirmPayment() {
    if (this.data.isPaying) return;

    const { seatId, date } = this.data;
    if (!seatId || !date) {
      wx.showToast({ title: '订单信息不完整', icon: 'none' });
      return;
    }

    this.setData({ isPaying: true });
    wx.showLoading({ title: '支付中...', mask: true });

    wx.cloud.callFunction({
      name: 'createReservation',
      data: { seatId, date },
    }).then((res) => {
      wx.hideLoading();
      this.setData({ isPaying: false });

      if (res.result && res.result.code === 0) {
        const reservation = res.result.data;
        wx.showModal({
          title: '支付成功',
          content: `订单号：${reservation.reservationId}\n座位：${this.data.seatName}\n日期：${this.data.date}`,
          showCancel: false,
          confirmText: '确定',
          success: () => {
            wx.switchTab({
              url: '/pages/myOrders/myOrders',
            });
          },
        });
      } else {
        const msg = res.result ? res.result.msg : '支付失败';
        wx.showModal({
          title: '支付失败',
          content: msg,
          showCancel: false,
        });
      }
    }).catch((err) => {
      wx.hideLoading();
      this.setData({ isPaying: false });
      console.error('支付请求失败:', err);
      const errMsg = err.errMsg || err.message || JSON.stringify(err);
      wx.showModal({
        title: '支付失败',
        content: `错误详情：${errMsg}\n\n请确认：\n1. app.js中env已配置\n2. 云函数已部署\n3. seats集合已初始化`,
        showCancel: false,
      });
    });
  },

  goBack() {
    wx.navigateBack();
  },
});
