# 数据库初始化指南

## 1. 创建集合

在微信开发者工具的"云开发"面板中，创建以下 4 个数据库集合：

| 集合名 | 用途 |
|--------|------|
| `users` | 用户信息表 |
| `seats` | 座位信息表 |
| `reservations` | 预约记录表 |
| `store_config` | 门店配置表 |

## 2. 设置集合权限

所有集合均设置为 **"仅创建者可读写"**（默认即可，云函数端有完整读写权限）。

## 3. 导入初始数据

### store_config 集合
在云开发控制台 → 数据库 → store_config → 添加记录，复制 `init-data.json` 中的 `store_config` 对象内容。

### seats 集合
在云开发控制台 → 数据库 → seats → 导入，选择 JSON 格式，导入 `init-data.json` 中的 `seats` 数组（15条记录）。

或者逐个添加 `init-data.json` 中的 `seats` 数组的每一条。

## 4. 上传并部署云函数

在微信开发者工具中，对 `cloudfunctions/` 下的每个云函数目录右键 → "上传并部署：云端安装依赖"：

- login
- getStoreConfig
- getSeatsByDate
- createReservation
- cancelReservation
- getMyReservations

## 5. 配置环境 ID

在 `miniprogram/app.js` 中，将 `env: 'your-env-id'` 替换为你的云开发环境 ID。

## 6. 座位布局图

座位布局图 `座位布局图.png` 已复制到 `miniprogram/images/seat-layout.png`。
- 本地测试：无需额外配置，Canvas 会自动加载本地底图
- 生产环境：将底图上传至云存储，更新 `store_config.floorPlan.imageUrl` 为 `cloud://` 路径
- 坐标系统：使用百分比(0-100)，基于底图 896×1200 尺寸，`init-data.json` 中已预置15个座位坐标

## 7. 替换轮播图

1. 在云开发控制台 → 存储 → 上传门店照片
2. 获取照片的 cloud:// 路径
3. 更新 `store_config` 集合中 `photos` 数组的图片路径
4. （可选）上传店铺俯瞰图/平面图，更新 `floorPlan.imageUrl`
