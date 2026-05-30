const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  const { seatIds, date } = event;

  if (!seatIds || !Array.isArray(seatIds) || seatIds.length === 0) {
    return { code: -1, msg: '参数不完整' };
  }

  try {
    const seatsRes = await db.collection('seats')
      .where({ seatId: db.command.in(seatIds) })
      .get();

    const seats = seatsRes.data;
    const occupiedMap = {};
    seats.forEach((s) => { occupiedMap[s.seatId] = s.occupiedDate === date; });

    const updates = seatIds.map((seatId) => {
      const seat = seats.find((s) => s.seatId === seatId);
      if (!seat) return null;

      const wasOccupied = occupiedMap[seatId];
      return db.collection('seats').doc(seat._id).update({
        data: {
          occupiedDate: wasOccupied ? '' : date,
          status: wasOccupied ? 'available' : 'occupied',
        },
      });
    }).filter(Boolean);

    await Promise.all(updates);

    return { code: 0, msg: '保存成功' };
  } catch (err) {
    console.error('updateSeatStatus error:', err);
    return { code: -1, msg: err.message };
  }
};
