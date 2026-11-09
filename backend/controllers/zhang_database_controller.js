/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 * 数据库连接测试控制器：使用页面提交的账号密码临时连接 MySQL
 */
const mysql = require('mysql2/promise');

/**
 * 测试数据库连接
 * 请求体：{ zhangUser, zhangPassword }
 */
async function zhangTestDatabase(zhangReq, zhangRes) {
  const zhangUser = (zhangReq.body.zhangUser || '').trim();
  const zhangPassword = zhangReq.body.zhangPassword || '';
  const zhangHost = process.env.DB_HOST || 'localhost';

  if (!zhangUser) {
    zhangRes.json({ code: 4001, msg: '用户名不能为空', data: null });
    return;
  }

  let zhangConn = null;

  try {
    zhangConn = await mysql.createConnection({
      host: zhangHost,
      user: zhangUser,
      password: zhangPassword,
      connectTimeout: 5000
    });

    const [zhangVersionRows] = await zhangConn.query('SELECT VERSION() AS zhangVersion');
    const [zhangDbRows] = await zhangConn.query('SHOW DATABASES');

    zhangRes.json({
      code: 0,
      msg: '数据库连接成功',
      data: {
        zhangHost: zhangHost,
        zhangUser: zhangUser,
        zhangVersion: zhangVersionRows[0].zhangVersion,
        zhangDatabaseCount: zhangDbRows.length,
        zhangDatabases: zhangDbRows.map((zhangRow) => zhangRow.Database)
      }
    });
  } catch (zhangErr) {
    console.error('[数据库测试] 连接失败：', zhangErr.code, zhangErr.message);

    const zhangMsgMap = {
      ER_ACCESS_DENIED_ERROR: '用户名或密码错误，无法连接数据库',
      ER_DBACCESS_DENIED_ERROR: '该账号没有访问权限',
      ECONNREFUSED: '无法连接 ' + zhangHost + '，请确认 MySQL 服务已启动',
      ETIMEDOUT: '连接超时，请检查主机地址与网络',
      ENOTFOUND: '主机地址不存在，请检查主机名'
    };

    zhangRes.json({
      code: 4002,
      msg: zhangMsgMap[zhangErr.code] || '连接失败：' + zhangErr.message,
      data: {
        zhangHost: zhangHost,
        zhangUser: zhangUser,
        zhangErrorCode: zhangErr.code || 'UNKNOWN'
      }
    });
  } finally {
    if (zhangConn) {
      await zhangConn.end().catch(() => {});
    }
  }
}

module.exports = { zhangTestDatabase };
