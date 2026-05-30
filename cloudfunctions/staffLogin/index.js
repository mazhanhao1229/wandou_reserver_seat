const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  const { password } = event;

  if (!password || password.length !== 6) {
    return { success: false, errMsg: '请输入6位管理密码' };
  }

  try {
    const res = await db.collection('store_config').get();
    const config = res.data[0] || {};
    const adminPassword = config.adminPassword || '123456';

    if (password !== adminPassword) {
      return { success: false, errMsg: '密码错误' };
    }

    const token = `ST${Date.now()}${Math.floor(Math.random() * 10000)}`;

    return { success: true, token };
  } catch (err) {
    console.error('staffLogin error:', err);
    return { success: false, errMsg: err.message };
  }
};
