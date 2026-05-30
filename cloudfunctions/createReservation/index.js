const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

function getSeatPrice(zone, dateStr) {
  const d = new Date(dateStr);
  const day = d.getDay();
  const isWeekend = day === 0 || day === 6;
  const isA = zone === 'A区';
  if (isWeekend) {
    return isA ? 49.9 : 39.9;
  }
  return isA ? 39.9 : 29.9;
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  const { date, seatIds, zones, phone, payType, couponCode } = event;

  if (!date) {
    return { success: false, errMsg: '参数不完整：缺少日期' };
  }
  if (!seatIds || (Array.isArray(seatIds) && seatIds.length === 0)) {
    return { success: false, errMsg: '参数不完整：缺少座位' };
  }
  if (!payType) {
    return { success: false, errMsg: '参数不完整：缺少支付方式' };
  }

  const seatIdList = Array.isArray(seatIds) ? seatIds : [seatIds];
  const zoneList = Array.isArray(zones) ? zones : (zones ? [zones] : []);

  if (seatIdList.length === 0) {
    return { success: false, errMsg: '请选择座位' };
  }

  if (payType === 'groupon' && !couponCode) {
    return { success: false, errMsg: '请填写团购券码' };
  }

  try {
    const seatRes = await db.collection('seats')
      .where({ seatId: db.command.in(seatIdList) })
      .get();

    if (seatRes.data.length !== seatIdList.length) {
      return { success: false, errMsg: '部分座位不存在' };
    }

    for (const seat of seatRes.data) {
      if (seat.occupiedDate === date) {
        return { success: false, errMsg: `座位 ${seat.seatId} 已被预约` };
      }
    }

    const outTradeNo = `R${Date.now()}${Math.floor(Math.random() * 1000)}`;

    const seats = [];
    let totalFee = 0;
    let totalAmount = 0;

    for (let i = 0; i < seatRes.data.length; i++) {
      const seat = seatRes.data[i];
      const zone = zoneList[i] || 'B区';
      const amount = getSeatPrice(zone, date);
      totalAmount += amount;
      totalFee += Math.round(amount * 100);

      seats.push({
        seatId: seat.seatId,
        seatName: seat.seatName,
        zone,
        amount: Math.round(amount * 100) / 100,
      });

      await db.collection('seats')
        .doc(seat._id)
        .update({
          data: {
            occupiedDate: date,
            status: 'occupied',
          },
        });
    }

    const reservation = {
      reservationId: outTradeNo,
      userId: openid,
      date,
      seats,
      totalAmount: Math.round(totalAmount * 100) / 100,
      phone: phone || '',
      payType,
      couponCode: payType === 'groupon' ? couponCode : '',
      verifyStatus: payType === 'wechat' ? '无需核销' : '待核销',
      status: '已预约',
      createTime: db.serverDate(),
      payTime: db.serverDate(),
      cancelTime: null,
    };

    await db.collection('reservations').add({ data: reservation });

    if (payType === 'wechat') {
      try {
        const payResult = await cloud.cloudPay.unifiedOrder({
          body: `拼豆工坊座位预约 x${seatIdList.length}`,
          outTradeNo,
          totalFee,
          spbillCreateIp: '127.0.0.1',
          functionName: 'createReservation',
          envId: cloud.DYNAMIC_CURRENT_ENV,
        });
        return { success: true, payment: payResult.payment, reservation };
      } catch (payErr) {
        for (const s of seats) {
          const seat = seatRes.data.find((st) => st.seatId === s.seatId);
          if (seat) {
            await db.collection('seats').doc(seat._id).update({
              data: { occupiedDate: '', status: 'available' },
            });
          }
        }
        console.error('微信支付下单失败:', payErr);
        return { success: false, errMsg: '支付下单失败，请稍后重试' };
      }
    }

    return { success: true, reservation };
  } catch (err) {
    console.error('createReservation error:', err);
    return { success: false, errMsg: err.message };
  }
};
