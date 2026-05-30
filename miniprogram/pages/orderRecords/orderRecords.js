Page({
  data: {
    orders: [],
    loading: true,
  },

  onShow() {
    this.loadOrders();
  },

  loadOrders() {
    this.setData({ loading: true });
    wx.cloud.callFunction({
      name: 'getMyReservations',
      data: {},
    }).then((res) => {
      if (res.result && res.result.code === 0) {
        const orders = (res.result.data || []).map((r) => {
          const createTime = r.createTime ? new Date(r.createTime) : null;
          const now = Date.now();
          const within30Min = createTime && (now - createTime.getTime() <= 30 * 60 * 1000);
          const deadlineDate = new Date(r.date + 'T11:00:00');
          const before11OnDate = now < deadlineDate.getTime();
          const canCancel = r.status === '已预约' && (within30Min || before11OnDate);

          const seats = r.seats || [{ seatId: r.seatId, seatName: r.seatName, amount: r.amount }];
          const seatNames = seats.map((s) => s.seatName).join('、');
          const seatIds = seats.map((s) => s.seatId).join(', ');

          return {
            id: r.reservationId,
            seats,
            seatIds,
            seatNames,
            seatCount: seats.length,
            date: r.date,
            time: createTime
              ? `${String(createTime.getHours()).padStart(2, '0')}:${String(createTime.getMinutes()).padStart(2, '0')}`
              : '--:--',
            status: r.status === '已预约' ? '待使用' : r.status === 'cancelled' ? '已取消' : r.status === '已完成' ? '已完成' : r.status,
            totalAmount: r.totalAmount || r.amount || 0,
            phone: r.phone || '',
            payType: r.payType || '',
            verifyStatus: r.verifyStatus || '',
            couponCode: r.couponCode || '',
            canCancel,
          };
        });
        this.setData({ orders, loading: false });
      } else {
        this.setData({ orders: [], loading: false });
      }
    }).catch((err) => {
      console.error('获取订单失败:', err);
      this.setData({ loading: false });
      wx.showToast({ title: '获取订单失败', icon: 'none' });
    });
  },

  viewOrderDetail(e) {
    const orderId = e.currentTarget.dataset.orderId;
    const order = this.data.orders.find((o) => o.id === orderId);
    if (order) {
      let content = `订单号：${order.id}\n日期：${order.date} ${order.time}\n状态：${order.status}\n座位（${order.seatCount}个）：${order.seatNames}\n金额：¥${order.totalAmount}\n支付方式：${order.payType === 'wechat' ? '微信支付' : order.payType === 'groupon' ? '团购核销' : '--'}`;
      if (order.phone) {
        const masked = order.phone.slice(0, 3) + '****' + order.phone.slice(7);
        content += `\n手机号：${masked}`;
      }
      if (order.verifyStatus && order.verifyStatus !== '无需核销') {
        content += `\n核销状态：${order.verifyStatus}`;
      }
      wx.showModal({
        title: '订单详情',
        content,
        showCancel: false,
      });
    }
  },

  cancelOrder(e) {
    const orderId = e.currentTarget.dataset.orderId;
    const order = this.data.orders.find((o) => o.id === orderId);
    if (!order || !order.canCancel) return;

    wx.showModal({
      title: '取消订单',
      content: `确定要取消订单 ${orderId} 吗？将释放 ${order.seatCount} 个座位。`,
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '取消中...', mask: true });
          wx.cloud.callFunction({
            name: 'cancelReservation',
            data: { reservationId: orderId },
          }).then((res) => {
            wx.hideLoading();
            if (res.result && res.result.code === 0) {
              wx.showToast({ title: '取消成功', icon: 'success' });
              this.loadOrders();
            } else {
              wx.showToast({ title: res.result.msg || '取消失败', icon: 'none' });
            }
          }).catch((err) => {
            wx.hideLoading();
            console.error('取消失败:', err);
            wx.showToast({ title: '取消失败，请重试', icon: 'none' });
          });
        }
      },
    });
  },
});
