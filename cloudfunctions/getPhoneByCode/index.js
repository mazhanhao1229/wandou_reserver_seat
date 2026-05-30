const cloud = require('wx-server-sdk');
cloud.init();

exports.main = async (event, context) => {
  const { code } = event;
  if (!code) {
    return { success: false, errMsg: '缺少code参数' };
  }
  try {
    const result = await cloud.openapi.phonenumber.getPhoneNumber({
      code: code,
    });
    return {
      success: true,
      phone: result.phoneInfo.phoneNumber,
    };
  } catch (err) {
    return {
      success: false,
      errMsg: err.message,
    };
  }
};
