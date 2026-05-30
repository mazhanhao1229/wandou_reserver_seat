const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

const SEAT_POSITIONS = [
  { seatId: 'A1', seatName: 'A区自习桌1号', label: 'A区', x: '20rpx', y: '550rpx', isLarge: true },
  { seatId: 'A2', seatName: 'A区自习桌2号', label: 'A区', x: '20rpx', y: '430rpx', isLarge: true },
  { seatId: 'A3', seatName: 'A区自习桌3号', label: 'A区', x: '20rpx', y: '310rpx', isLarge: true },
  { seatId: 'A4', seatName: 'A区自习桌4号', label: 'A区', x: '20rpx', y: '40rpx', isLarge: true },
  { seatId: 'A5', seatName: 'A区自习桌5号', label: 'A区', x: '140rpx', y: '40rpx', isLarge: true },
  { seatId: 'A6', seatName: 'A区自习桌6号', label: 'A区', x: '260rpx', y: '40rpx', isLarge: true },
  { seatId: 'A7', seatName: 'A区自习桌7号', label: 'A区', x: '380rpx', y: '40rpx', isLarge: true },
  { seatId: 'A8', seatName: 'A区自习桌8号', label: 'A区', x: '500rpx', y: '40rpx', isLarge: true },
  { seatId: 'A9', seatName: 'A区自习桌9号', label: 'A区', x: '620rpx', y: '40rpx', isLarge: true },
  { seatId: 'B1', seatName: 'B区普通桌1号', label: 'B区', x: '180rpx', y: '260rpx' },
  { seatId: 'B2', seatName: 'B区普通桌2号', label: 'B区', x: '280rpx', y: '260rpx' },
  { seatId: 'B3', seatName: 'B区普通桌3号', label: 'B区', x: '380rpx', y: '260rpx' },
  { seatId: 'B4', seatName: 'B区普通桌4号', label: 'B区', x: '480rpx', y: '260rpx' },
  { seatId: 'B5', seatName: 'B区普通桌5号', label: 'B区', x: '180rpx', y: '370rpx' },
  { seatId: 'B6', seatName: 'B区普通桌6号', label: 'B区', x: '280rpx', y: '370rpx' },
  { seatId: 'B7', seatName: 'B区普通桌7号', label: 'B区', x: '380rpx', y: '370rpx' },
  { seatId: 'B8', seatName: 'B区普通桌8号', label: 'B区', x: '480rpx', y: '370rpx' },
  { seatId: 'B9', seatName: 'B区普通桌9号', label: 'B区', x: '160rpx', y: '540rpx' },
  { seatId: 'B10', seatName: 'B区普通桌10号', label: 'B区', x: '250rpx', y: '540rpx' },
  { seatId: 'B11', seatName: 'B区普通桌11号', label: 'B区', x: '340rpx', y: '540rpx' },
  { seatId: 'B12', seatName: 'B区普通桌12号', label: 'B区', x: '430rpx', y: '540rpx' },
  { seatId: 'B13', seatName: 'B区普通桌13号', label: 'B区', x: '160rpx', y: '680rpx' },
  { seatId: 'B14', seatName: 'B区普通桌14号', label: 'B区', x: '250rpx', y: '680rpx' },
  { seatId: 'B15', seatName: 'B区普通桌15号', label: 'B区', x: '340rpx', y: '680rpx' },
  { seatId: 'B16', seatName: 'B区普通桌16号', label: 'B区', x: '430rpx', y: '680rpx' },
];

function buildSeatClasses(seats, modifiedSeats) {
  return seats.map((s) => {
    const cls = [
      'seat-item',
      s.isLarge ? 'seat-item--large' : '',
      s.isMyReservation ? 'seat-item--my-reservation' : '',
      s.isOccupied && !s.isMyReservation ? 'seat-item--occupied' : '',
      s.isSelected ? 'seat-item--selected' : '',
      modifiedSeats.indexOf(s.id) !== -1 ? 'seat-item--modified' : '',
    ].filter(Boolean).join(' ');
    return { ...s, cls };
  });
}

Page({
  data: {
    seats: [],
    selectedSeats: [],
    selectedInfoText: '',
    dateList: [],
    selectedDate: '',
    isMerchantMode: false,
    modifiedSeats: [],
    loading: true,
  },

  onLoad(options) {
    const isMerchantMode = options && options.mode === 'merchant';
    this.setData({ isMerchantMode });
    this.initDateList();
  },

  initDateList() {
    const today = new Date();
    const list = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(today.getTime() + i * DAY_MS);
      const month = d.getMonth() + 1;
      const day = d.getDate();
      list.push({
        value: `${d.getFullYear()}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        week: WEEK_NAMES[d.getDay()],
        day: String(day),
        month: `${month}月`,
      });
    }
    const seats = buildSeatClasses(SEAT_POSITIONS.map((pos) => ({
      ...pos,
      id: pos.seatId,
      number: pos.seatId,
      isOccupied: false,
      isMyReservation: false,
      isSelected: false,
    })), []);
    this.setData({ dateList: list, selectedDate: list[0].value, seats });
    this.fetchSeatsByDate(list[0].value);
  },

  selectDate(e) {
    const date = e.currentTarget.dataset.date;
    const seats = buildSeatClasses(
      SEAT_POSITIONS.map((pos) => ({
        ...pos,
        id: pos.seatId,
        number: pos.seatId,
        isOccupied: false,
        isMyReservation: false,
        isSelected: false,
      })),
      []
    );
    this.setData({ selectedDate: date, selectedSeats: [], selectedInfoText: '', modifiedSeats: [], seats });
    this.fetchSeatsByDate(date);
  },

  fetchSeatsByDate(date) {
    wx.cloud.callFunction({
      name: 'getSeatsByDate',
      data: { date },
    }).then((res) => {
      const cloudSeats = res.result && res.result.code === 0 ? res.result.data : [];
      const myReservedSeatIds = res.result && res.result.myReservedSeatIds ? res.result.myReservedSeatIds : [];
      const mySet = {};
      myReservedSeatIds.forEach((id) => { mySet[id] = true; });

      const occupiedMap = {};
      cloudSeats.forEach((s) => { occupiedMap[s.seatId] = s.isOccupied; });

      let seats = SEAT_POSITIONS.map((pos) => ({
        ...pos,
        id: pos.seatId,
        number: pos.seatId,
        isOccupied: !!occupiedMap[pos.seatId],
        isMyReservation: !!mySet[pos.seatId],
        isSelected: false,
      }));
      seats = buildSeatClasses(seats, this.data.modifiedSeats);
      this.setData({ seats });
    }).catch((err) => {
      console.error('获取座位失败:', err);
    });
  },

  selectSeat(e) {
    const seatId = e.currentTarget.dataset.seat;
    if (!seatId) return;

    if (this.data.isMerchantMode) {
      this.toggleSeatOccupied(seatId);
      return;
    }

    const seat = this.data.seats.find((s) => s.id === seatId);
    if (!seat || seat.isOccupied || seat.isMyReservation) {
      if (seat && seat.isMyReservation) {
        wx.showToast({ title: '您已预约过该座位', icon: 'none' });
      } else if (seat && seat.isOccupied) {
        wx.showToast({ title: '该座位已被占用', icon: 'none' });
      }
      return;
    }

    const idx = this.data.selectedSeats.indexOf(seatId);
    const isSelecting = idx === -1;

    if (isSelecting && this.data.selectedSeats.length >= 2) {
      wx.showToast({ title: '单次最多预约2个座位', icon: 'none' });
      return;
    }

    let newSelectedSeats;
    if (isSelecting) {
      newSelectedSeats = [...this.data.selectedSeats, seatId];
    } else {
      newSelectedSeats = [...this.data.selectedSeats];
      newSelectedSeats.splice(idx, 1);
    }

    const newSeats = buildSeatClasses(
      this.data.seats.map((s) => (s.id === seatId ? { ...s, isSelected: isSelecting } : s)),
      this.data.modifiedSeats
    );

    const selectedInfoText = newSelectedSeats.length > 0
      ? `${this.data.selectedDate} ${newSelectedSeats.length}个座位（${newSelectedSeats.join(', ')}）`
      : '';

    this.setData({
      seats: newSeats,
      selectedSeats: newSelectedSeats,
      selectedInfoText,
    });
  },

  toggleSeatOccupied(seatId) {
    let modifiedSeats = [...this.data.modifiedSeats];
    const index = modifiedSeats.indexOf(seatId);
    if (index > -1) {
      modifiedSeats.splice(index, 1);
    } else {
      modifiedSeats.push(seatId);
    }

    const newSeats = buildSeatClasses(
      this.data.seats.map((seat) => {
        if (seat.id === seatId) {
          return { ...seat, isOccupied: !seat.isOccupied };
        }
        return seat;
      }),
      modifiedSeats
    );

    this.setData({ seats: newSeats, modifiedSeats });
  },

  goToPayment() {
    const { selectedSeats, selectedDate } = this.data;
    if (selectedSeats.length === 0 || !selectedDate) return;

    if (!getApp().globalData.isLoggedIn) {
      wx.showModal({
        title: '请先登录',
        content: '您还未登录，请先登录后再预约',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) {
            wx.switchTab({ url: '/pages/index/index' });
          }
        },
      });
      return;
    }

    const seatIdArr = selectedSeats;
    const nameArr = [];
    const zoneArr = [];
    selectedSeats.forEach((sid) => {
      const s = this.data.seats.find((item) => item.id === sid);
      nameArr.push(s ? s.seatName : sid);
      zoneArr.push(s ? s.label : 'B区');
    });

    wx.navigateTo({
      url: `/pages/orderConfirm/orderConfirm?seatIds=${encodeURIComponent(seatIdArr.join(','))}&seatNames=${encodeURIComponent(nameArr.join(','))}&zones=${encodeURIComponent(zoneArr.join(','))}&date=${encodeURIComponent(selectedDate)}&count=${selectedSeats.length}`,
    });
  },

  saveChanges() {
    const { modifiedSeats, selectedDate } = this.data;
    if (modifiedSeats.length === 0) {
      wx.showToast({ title: '没有修改需要保存', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '保存中...', mask: true });

    wx.cloud.callFunction({
      name: 'updateSeatStatus',
      data: { seatIds: modifiedSeats, date: selectedDate },
    }).then((res) => {
      wx.hideLoading();
      if (res.result && res.result.code === 0) {
        wx.showToast({ title: '保存成功', icon: 'success' });
        const seats = buildSeatClasses(this.data.seats, []);
        this.setData({ modifiedSeats: [], seats });
      } else {
        wx.showToast({ title: res.result.msg || '保存失败', icon: 'none' });
      }
    }).catch((err) => {
      wx.hideLoading();
      console.error('保存失败:', err);
      wx.showToast({ title: '保存失败，请重试', icon: 'none' });
    });
  },
});
