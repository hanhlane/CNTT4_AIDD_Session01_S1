'use strict';

const sampleTasks = [
  { id: 'T1', title: 'Nộp báo cáo tháng 11', due: '2026-12-06', done: false },
  { id: 'T2', title: 'Gửi kế hoạch tuần cho nhóm', due: '2026-12-07', done: false },
  { id: 'T3', title: 'Chốt danh sách khách mời', due: null, done: false },
  { id: 'T4', title: 'Họp rà soát tiến độ giữa tuần', due: '2026-12-09', done: false },
  { id: 'T5', title: 'Gửi hóa đơn đối tác', due: '2026-12-10', done: true },
  { id: 'T6', title: 'Tổng hợp số liệu cuối tuần', due: '2026-12-13', done: false },
  { id: 'T7', title: 'Chuẩn bị bài họp Thứ Hai tới', due: '2026-12-14', done: false },
  { id: 'T8', title: 'Thanh toán tiền điện tháng 11', due: '2026-12-04', done: true },
];

function isIsoDateString(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function toLocalDate(now) {
  if (now === undefined) {
    return new Date();
  }
  if (now instanceof Date) {
    return now;
  }
  if (isIsoDateString(now)) {
    const parts = now.split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }
  return new Date(now);
}

function todayLocal(now) {
  const date = toLocalDate(now);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function weekRangeLocal(now) {
  const date = toLocalDate(now);
  const dayOfWeek = date.getDay();
  const offsetToMonday = (dayOfWeek + 6) % 7;
  const monday = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() - offsetToMonday
  );
  const sunday = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() - offsetToMonday + 6
  );
  return {
    start: todayLocal(monday),
    end: todayLocal(sunday),
  };
}

function getTaskDue(task) {
  if (task.due !== undefined) {
    return task.due;
  }
  return task.dueDate;
}

function isTaskDone(task) {
  return task.done === true || task.completed === true || task.status === 'done';
}

// Định nghĩa: "Việc trong tuần" là các việc chưa hoàn thành, đã có ngày hạn,
// và có ngày hạn nằm từ Thứ Hai đến hết Chủ Nhật của tuần lịch (theo giờ máy) chứa now.
function thisWeek(tasks, now) {
  if (!Array.isArray(tasks)) {
    return [];
  }
  const range = weekRangeLocal(now);
  return tasks.filter((task) => {
    if (!task || isTaskDone(task)) {
      return false;
    }
    const due = getTaskDue(task);
    if (!isIsoDateString(due)) {
      return false;
    }
    return due >= range.start && due <= range.end;
  });
}

const cases = [
  {
    label: 'Chủ Nhật 06/12 23:30',
    now: new Date(2026, 11, 6, 23, 30),
    expected: ['T1'],
    note: 'Ngay trước ranh giới đầu tuần 07/12 (cuối tuần 30/11-06/12)',
  },
  {
    label: 'Thứ Hai 07/12 00:30',
    now: new Date(2026, 11, 7, 0, 30),
    expected: ['T2', 'T4', 'T6'],
    note: 'Sáng sớm ngay sau ranh giới đầu tuần 07/12 (kiểm lỗi UTC ở giờ VN)',
  },
  {
    label: 'Thứ Hai 07/12 09:00',
    now: new Date(2026, 11, 7, 9, 0),
    expected: ['T2', 'T4', 'T6'],
    note: 'Sáng Thứ Hai giờ làm việc',
  },
  {
    label: 'Thứ Tư 09/12 14:00',
    now: new Date(2026, 11, 9, 14, 0),
    expected: ['T2', 'T4', 'T6'],
    note: 'Giữa tuần: khung tuần lịch không trượt theo ngày',
  },
  {
    label: 'Chủ Nhật 13/12 06:00',
    now: new Date(2026, 11, 13, 6, 0),
    expected: ['T2', 'T4', 'T6'],
    note: 'Sáng sớm Chủ Nhật cuối tuần (kiểm lỗi UTC ở giờ VN)',
  },
  {
    label: 'Chủ Nhật 13/12 23:30',
    now: new Date(2026, 11, 13, 23, 30),
    expected: ['T2', 'T4', 'T6'],
    note: 'Ngay trước ranh giới cuối tuần 13/12 (kiểm lỗi UTC ở giờ New York)',
  },
  {
    label: 'Thứ Hai 14/12 00:30',
    now: new Date(2026, 11, 14, 0, 30),
    expected: ['T7'],
    note: 'Sáng sớm ngay sau ranh giới sang tuần mới 14/12-20/12',
  },
  {
    label: 'Thứ Hai 21/12 09:00',
    now: new Date(2026, 11, 21, 9, 0),
    expected: [],
    note: 'Tuần không có việc nào đến hạn',
  },
];

function formatIds(ids) {
  return ids.length === 0 ? '(rỗng)' : ids.join(', ');
}

function runTable() {
  for (const row of cases) {
    const actualIds = thisWeek(sampleTasks, row.now).map((task) => task.id);
    const expectedText = formatIds(row.expected);
    const actualText = formatIds(actualIds);
    console.log(
      `${row.label} | mong đợi: ${expectedText} | thực tế: ${actualText}`
    );
  }
}

if (require.main === module) {
  runTable();
}

module.exports = {
  tasks: sampleTasks,
  todayLocal,
  thisWeek,
  cases,
};
