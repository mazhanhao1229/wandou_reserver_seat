const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;

  try {
    const res = await db
      .collection('reservations')
      .where({ userId: openid })
      .orderBy('createTime', 'desc')
      .get();

    return { code: 0, data: res.data };
  } catch (err) {
    console.error('getMyReservations error:', err);
    return { code: -1, msg: err.message };
  }
};
