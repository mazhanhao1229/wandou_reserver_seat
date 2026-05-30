const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  const { reservationId } = event;

  if (!reservationId) {
    return { success: false, errMsg: '参数不完整' };
  }

  try {
    const res = await db
      .collection('reservations')
      .where({ reservationId })
      .get();

    if (res.data.length === 0) {
      return { success: false, errMsg: '预约记录不存在' };
    }

    const reservation = res.data[0];

    if (reservation.status === 'cancelled' || reservation.status === '已取消') {
      return { success: false, errMsg: '该订单已取消，无法核销' };
    }

    if (reservation.status === '已完成') {
      return { success: false, errMsg: '该订单已核销' };
    }

    await db
      .collection('reservations')
      .doc(reservation._id)
      .update({
        data: {
          verifyStatus: '已核销',
          status: '已完成',
        },
      });

    return { success: true, msg: '核销成功' };
  } catch (err) {
    console.error('staffVerifyCoupon error:', err);
    return { success: false, errMsg: err.message };
  }
};
