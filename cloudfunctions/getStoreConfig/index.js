const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  try {
    const res = await db.collection('store_config').limit(1).get();

    if (res.data.length === 0) {
      return { code: -1, msg: '门店配置未找到' };
    }

    return { code: 0, data: res.data[0] };
  } catch (err) {
    console.error('getStoreConfig error:', err);
    return { code: -1, msg: err.message };
  }
};
