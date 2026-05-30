const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  const { reservationId, byMerchant } = event;

  if (!reservationId) {
    return { code: -1, msg: '参数不完整' };
  }

  try {
    const where = { reservationId };
    if (!byMerchant) {
      where.userId = openid;
    }
    const resRes = await db
      .collection('reservations')
      .where(where)
      .get();

    if (resRes.data.length === 0) {
      return { code: -1, msg: '预约记录不存在' };
    }

    const reservation = resRes.data[0];

    if (reservation.status !== 'reserved' && reservation.status !== '已预约') {
      return { code: -1, msg: '该预约不可取消' };
    }

    if (!byMerchant) {
      const now = new Date();
      const createTime = new Date(reservation.createTime);
      const within30Min = now.getTime() - createTime.getTime() <= 30 * 60 * 1000;

      const deadlineDate = new Date(reservation.date + 'T11:00:00');
      const before11OnDate = now.getTime() < deadlineDate.getTime();

      if (!within30Min && !before11OnDate) {
        return { code: -1, msg: '已超过取消时限（预约后30分钟内或当天11:00前可取消）' };
      }
    }

    const seatIds = reservation.seats
      ? reservation.seats.map((s) => s.seatId)
      : (reservation.seatId ? [reservation.seatId] : []);

    if (seatIds.length > 0) {
      const seatRes = await db
        .collection('seats')
        .where({ seatId: db.command.in(seatIds) })
        .get();

      for (const seat of seatRes.data) {
        await db
          .collection('seats')
          .doc(seat._id)
          .update({
            data: {
              occupiedDate: '',
              status: 'available',
            },
          });
      }
    }

    await db
      .collection('reservations')
      .doc(reservation._id)
      .update({
        data: {
          status: 'cancelled',
          cancelTime: db.serverDate(),
        },
      });

    return { code: 0, msg: '取消成功' };
  } catch (err) {
    console.error('cancelReservation error:', err);
    return { code: -1, msg: err.message };
  }
};
