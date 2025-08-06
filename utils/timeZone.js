const moment = require('moment-timezone');

function getISTDayRange() {
  const now = moment().tz('Asia/Kolkata');
  return {
    start: now.clone().startOf('day').format('YYYY-MM-DD HH:mm:ss'),
    end: now.clone().endOf('day').format('YYYY-MM-DD HH:mm:ss'),
    now: now.format('YYYY-MM-DD HH:mm:ss')
  };
}

module.exports = { getISTDayRange };