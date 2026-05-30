const WEEK_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const DAY_MS = 24 * 60 * 60 * 1000;

Page({
  data: {
    reservations: [],
    loading: true,
    filterStatus: '',
    filterDate: '',
    filteredList: [],
    dateList: [],
  },

  onShow() {
    this.initDateList();
    this.loadReservations();
  },

  initDateList() {
    const today = new Date();
    const list = [{ value: '', label: '全部' }];
    for (let i = 0; i < 14; i++) {
      const d = new Date(today.getTime() + i * DAY_MS);
      const month = d.getMonth() + 1;
      const day = d.getDate();
      list.push({
        value: `${d.getFullYear()}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        label: `${month}/${day} ${WEEK_NAMES[d.getDay()]}`,
      });
    }
    this.setData({ dateList: list });
  },

  loadReservations() {
    this.setData({ loading: true });
    wx.cloud.callFunction({
      name: 'getAllReservations',
      data: {},
    }).then((res) => {
      if (res.result && res.result.code === 0) {
        const reservations = (res.result.data || []).map((r) => {
          const d = new Date(r.createTime);
          const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          const timeStr = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
          const weekDay = WEEK_NAMES[d.getDay()];
          const seats = r.seats || [{ seatId: r.seatId, seatName: r.seatName, amount: r.amount }];
          return {
            ...r,
            seats,
            seatNames: seats.map((s) => s.seatName + '（' + s.seatId + '）').join('、'),
            seatCount: seats.length,
            totalAmount: r.totalAmount || r.amount || 0,
            dateStr: `${dateStr} ${weekDay}`,
            timeStr,
            statusText: r.status === '已预约' ? '待使用' : r.status === 'cancelled' || r.status === '已取消' ? '已取消' : r.status === '已完成' ? '已完成' : r.status,
            couponCode: r.couponCode || '',
            payType: r.payType || '',
          };
        });
        this.setData({ reservations, loading: false });
        this.applyFilter();
      } else {
        this.setData({ reservations: [], loading: false });
      }
    }).catch((err) => {
      console.error('获取预约记录失败:', err);
      this.setData({ loading: false });
      wx.showToast({ title: '加载失败', icon: 'none' });
    });
  },

  applyFilter() {
    const { reservations, filterStatus, filterDate } = this.data;
    let list = reservations;

    if (filterDate) {
      list = list.filter((r) => r.date === filterDate);
    }

    if (filterStatus === '待核销') {
      list = list.filter((r) => r.verifyStatus === '待核销');
    } else if (filterStatus) {
      list = list.filter((r) => r.status === filterStatus);
    }

    this.setData({ filteredList: list });
  },

  selectDate(e) {
    const date = e.currentTarget.dataset.date;
    this.setData({ filterDate: date }, () => this.applyFilter());
  },

  setFilter(e) {
    const status = e.currentTarget.dataset.status;
    this.setData({ filterStatus: status }, () => this.applyFilter());
  },

  copyCouponCode(e) {
    const code = e.currentTarget.dataset.code;
    if (!code) return;
    wx.setClipboardData({
      data: code,
      success: () => wx.showToast({ title: '已复制', icon: 'success' }),
    });
  },

  callCustomer(e) {
    const phone = e.currentTarget.dataset.phone;
    if (!phone) return;
    wx.makePhoneCall({ phoneNumber: phone });
  },

  verifyCoupon(e) {
    const reservationId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认核销',
      content: '确认核销该团购券？核销后订单状态将变为已完成。',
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
              this.loadReservations();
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

  cancelByMerchant(e) {
    const reservationId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '取消预约',
      content: '确定要取消该预约吗？将释放对应座位。',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '取消中...', mask: true });
          wx.cloud.callFunction({
            name: 'cancelReservation',
            data: { reservationId, byMerchant: true },
          }).then((res) => {
            wx.hideLoading();
            if (res.result && res.result.code === 0) {
              wx.showToast({ title: '已取消', icon: 'success' });
              this.loadReservations();
            } else {
              wx.showToast({ title: res.result.msg || '取消失败', icon: 'none' });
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
