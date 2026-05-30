const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  const { date } = event;

  if (!date) {
    return { code: -1, msg: '日期参数不能为空' };
  }

  try {
    const res = await db.collection('seats').get();

    const seats = res.data.map((seat) => ({
      ...seat,
      isOccupied: seat.occupiedDate === date,
    }));

    let myReservedSeatIds = [];
    if (openid) {
      const myRes = await db.collection('reservations')
        .where({
          userId: openid,
          date,
          status: db.command.in(['已预约', 'reserved']),
        })
        .get();
      myRes.data.forEach((r) => {
        if (r.seats) {
          r.seats.forEach((s) => myReservedSeatIds.push(s.seatId));
        } else if (r.seatId) {
          myReservedSeatIds.push(r.seatId);
        }
      });
    }

    return { code: 0, data: seats, myReservedSeatIds };
  } catch (err) {
    console.error('getSeatsByDate error:', err);
    return { code: -1, msg: err.message };
  }
};
