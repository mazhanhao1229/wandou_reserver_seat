function getSeatPrice(zone, dateStr) {
  const d = new Date(dateStr);
  const day = d.getDay();
  const isWeekend = day === 0 || day === 6;
  const isA = zone === 'A区';
  if (isWeekend) {
    return isA ? 49.9 : 39.9;
  }
  return isA ? 39.9 : 29.9;
}

function formatPriceBreakdown(seatNames, zones, dateStr) {
  const parts = [];
  for (let i = 0; i < seatNames.length; i++) {
    const price = getSeatPrice(zones[i], dateStr);
    parts.push(`${seatNames[i]}(¥${price})`);
  }
  return parts.join('、');
}

Page({
  data: {
    seatIds: [],
    seatNames: [],
    zones: [],
    seatCount: 1,
    date: '',
    totalAmount: '--',
    priceBreakdown: '',
    phone: '',
    payType: 'wechat',
    couponCode: '',
    submitting: false,
  },

  onLoad(options) {
    const seatIdsRaw = options && options.seatIds ? decodeURIComponent(options.seatIds) : '';
    const seatNamesRaw = options && options.seatNames ? decodeURIComponent(options.seatNames) : '';
    const zonesRaw = options && options.zones ? decodeURIComponent(options.zones) : '';
    const date = options && options.date ? decodeURIComponent(options.date) : '';
    const count = parseInt(options.count, 10) || 1;

    const seatIds = seatIdsRaw ? seatIdsRaw.split(',') : [];
    const seatNames = seatNamesRaw ? seatNamesRaw.split(',') : [];
    const zones = zonesRaw ? zonesRaw.split(',') : [];

    let total = 0;
    for (let i = 0; i < seatIds.length; i++) {
      total += getSeatPrice(zones[i] || 'B区', date);
    }
    const totalAmount = total.toFixed(1);
    const priceBreakdown = formatPriceBreakdown(seatNames, zones, date);

    this.setData({
      seatIds,
      seatNames,
      zones,
      seatCount: count,
      date,
      totalAmount,
      priceBreakdown,
    });
  },

  onPhoneInput(e) {
    this.setData({ phone: e.detail.value });
  },

  onPayTypeChange(e) {
    this.setData({ payType: e.detail.value });
  },

  onCouponInput(e) {
    this.setData({ couponCode: e.detail.value });
  },

  submit() {
    if (this.data.submitting) return;

    const { seatIds, zones, date, payType, couponCode, phone } = this.data;

    if (!date) {
      wx.showToast({ title: '预约日期异常，请返回重选', icon: 'none' });
      return;
    }
    if (!seatIds || seatIds.length === 0) {
      wx.showToast({ title: '未选择座位，请返回重选', icon: 'none' });
      return;
    }
    if (!payType) {
      wx.showToast({ title: '请选择支付方式', icon: 'none' });
      return;
    }

    if (!phone.trim() || phone.length !== 11) {
      wx.showToast({ title: '请输入正确的11位手机号', icon: 'none' });
      return;
    }

    if (payType === 'groupon' && !couponCode.trim()) {
      wx.showToast({ title: '请输入团购券码', icon: 'none' });
      return;
    }

    this.setData({ submitting: true });
    wx.showLoading({ title: '提交中...', mask: true });

    wx.cloud.callFunction({
      name: 'createReservation',
      data: {
        date,
        seatIds,
        zones,
        phone: phone || '',
        payType,
        couponCode: payType === 'groupon' ? couponCode.trim() : '',
      },
    }).then((res) => {
      wx.hideLoading();
      this.setData({ submitting: false });

      if (!res.result || !res.result.success) {
        wx.showToast({ title: res.result?.errMsg || '提交失败', icon: 'none' });
        return;
      }

      const reservation = res.result.reservation;
      const reservationId = reservation ? reservation.reservationId : '';
      const { seatNames } = this.data;

      if (payType === 'wechat') {
        const payment = res.result.payment;
        if (!payment) {
          wx.showToast({ title: '获取支付参数失败', icon: 'none' });
          return;
        }
        wx.requestPayment({
          timeStamp: payment.timeStamp,
          nonceStr: payment.nonceStr,
          package: payment.package,
          signType: payment.signType || 'MD5',
          paySign: payment.paySign,
          success: () => {
            wx.redirectTo({
              url: `/pages/reserveSuccess/reserveSuccess?reservationId=${reservationId}&seatName=${encodeURIComponent(seatNames.join('、'))}&date=${encodeURIComponent(date)}&payType=${payType}&count=${seatIds.length}`,
            });
          },
          fail: () => {
            wx.showToast({ title: '支付失败，请重试', icon: 'none' });
          },
        });
      } else {
        wx.redirectTo({
          url: `/pages/reserveSuccess/reserveSuccess?reservationId=${reservationId}&seatName=${encodeURIComponent(seatNames.join('、'))}&date=${encodeURIComponent(date)}&payType=${payType}&count=${seatIds.length}`,
        });
      }
    }).catch((err) => {
      wx.hideLoading();
      this.setData({ submitting: false });
      console.error('提交失败:', err);
      wx.showToast({ title: '网络异常，请重试', icon: 'none' });
    });
  },
});
