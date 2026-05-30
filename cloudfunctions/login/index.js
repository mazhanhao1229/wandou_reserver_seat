const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;

  try {
    const userRes = await db.collection('users').where({ openid }).get();

    let userInfo;
    if (userRes.data.length === 0) {
      const newUser = {
        openid,
        nickName: '',
        avatarUrl: '',
        createTime: db.serverDate(),
      };
      await db.collection('users').add({ data: newUser });
      userInfo = newUser;
    } else {
      userInfo = userRes.data[0];
    }

    return {
      openid,
      userInfo,
    };
  } catch (err) {
    console.error('login error:', err);
    return {
      openid,
      error: err.message,
    };
  }
};
