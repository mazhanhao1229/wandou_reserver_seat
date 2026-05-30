const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

const SEATS = [
  { seatId: 'A1', seatName: 'A区自习桌1号', status: 'available', occupiedDate: '' },
  { seatId: 'A2', seatName: 'A区自习桌2号', status: 'available', occupiedDate: '' },
  { seatId: 'A3', seatName: 'A区自习桌3号', status: 'available', occupiedDate: '' },
  { seatId: 'A4', seatName: 'A区自习桌4号', status: 'available', occupiedDate: '' },
  { seatId: 'A5', seatName: 'A区自习桌5号', status: 'available', occupiedDate: '' },
  { seatId: 'A6', seatName: 'A区自习桌6号', status: 'available', occupiedDate: '' },
  { seatId: 'A7', seatName: 'A区自习桌7号', status: 'available', occupiedDate: '' },
  { seatId: 'A8', seatName: 'A区自习桌8号', status: 'available', occupiedDate: '' },
  { seatId: 'A9', seatName: 'A区自习桌9号', status: 'available', occupiedDate: '' },
  { seatId: 'B1', seatName: 'B区普通桌1号', status: 'available', occupiedDate: '' },
  { seatId: 'B2', seatName: 'B区普通桌2号', status: 'available', occupiedDate: '' },
  { seatId: 'B3', seatName: 'B区普通桌3号', status: 'available', occupiedDate: '' },
  { seatId: 'B4', seatName: 'B区普通桌4号', status: 'available', occupiedDate: '' },
  { seatId: 'B5', seatName: 'B区普通桌5号', status: 'available', occupiedDate: '' },
  { seatId: 'B6', seatName: 'B区普通桌6号', status: 'available', occupiedDate: '' },
  { seatId: 'B7', seatName: 'B区普通桌7号', status: 'available', occupiedDate: '' },
  { seatId: 'B8', seatName: 'B区普通桌8号', status: 'available', occupiedDate: '' },
  { seatId: 'B9', seatName: 'B区普通桌9号', status: 'available', occupiedDate: '' },
  { seatId: 'B10', seatName: 'B区普通桌10号', status: 'available', occupiedDate: '' },
  { seatId: 'B11', seatName: 'B区普通桌11号', status: 'available', occupiedDate: '' },
  { seatId: 'B12', seatName: 'B区普通桌12号', status: 'available', occupiedDate: '' },
  { seatId: 'B13', seatName: 'B区普通桌13号', status: 'available', occupiedDate: '' },
  { seatId: 'B14', seatName: 'B区普通桌14号', status: 'available', occupiedDate: '' },
  { seatId: 'B15', seatName: 'B区普通桌15号', status: 'available', occupiedDate: '' },
  { seatId: 'B16', seatName: 'B区普通桌16号', status: 'available', occupiedDate: '' },
];

exports.main = async (event, context) => {
  const { action = 'init' } = event;

  try {
    if (action === 'init') {
      // 先清空已有数据
      const existing = await db.collection('seats').get();
      if (existing.data.length > 0) {
        const deleteTasks = existing.data.map((doc) =>
          db.collection('seats').doc(doc._id).remove()
        );
        await Promise.all(deleteTasks);
      }

      // 批量写入 25 个座位
      const addTasks = SEATS.map((seat) =>
        db.collection('seats').add({ data: seat })
      );
      await Promise.all(addTasks);

      return { code: 0, msg: `初始化成功，已写入 ${SEATS.length} 个座位` };
    }

    if (action === 'reset') {
      // 重置所有座位为可用状态
      const existing = await db.collection('seats').get();
      const resetTasks = existing.data.map((doc) =>
        db.collection('seats').doc(doc._id).update({
          data: { status: 'available', occupiedDate: '' },
        })
      );
      await Promise.all(resetTasks);

      return { code: 0, msg: `已重置 ${existing.data.length} 个座位` };
    }

    return { code: -1, msg: '未知操作，支持 init / reset' };
  } catch (err) {
    console.error('initSeats error:', err);
    return { code: -1, msg: err.message };
  }
};
