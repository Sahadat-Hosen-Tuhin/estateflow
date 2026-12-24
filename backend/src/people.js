const { z } = require('zod')
const { register, pick, text, date } = require('./actions')
const {
  day,
  shift,
  valid,
  ensure,
  add,
  notify,
  team,
  staff,
  same,
  can,
} = require('./core')
const weekend = (d) => [5, 6].includes(new Date(d).getUTCDay())
const holiday = (d) => ['02-21', '03-26', '12-16'].includes(d.slice(5))
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)
const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3))
function hours(start, end) {
  const elapsed = minutes(end) - minutes(start)
  valid(elapsed >= 0, 'Checkout must follow check-in')
  const net = Math.max(0, elapsed - Math.min(60, Math.max(0, elapsed - 240)))
  return {
    hours: Math.round(net / 6) / 10,
    overtime: Math.max(0, Math.round((net - 480) / 6) / 10),
  }
}
const status = (start) => (start > '09:10' ? 'Late' : 'Present')
function record(db, user, date) {
  return db.attendance.find((r) => r.user === user && r.date === date)
}
register('punch', 'staff', { action: z.enum(['In', 'Out']) }, (db, u, d) => {
  const now = new Date(),
    today = day(now),
    time = new Date(+now + 21600000).toISOString().slice(11, 16)
  const row = record(db, u.id, today)
  if (d.action === 'In') {
    valid(!row || row.status === 'Holiday', 'Already recorded today')
    return row
      ? Object.assign(row, { start: time, status: status(time) })
      : add(db, 'attendance', { user: u.id, start: time, status: status(time) })
  }
  valid(row?.start && !row.end, 'No open shift')
  return Object.assign(row, hours(row.start, time), { end: time })
})
register(
  'correction',
  'staff',
  { date, start: time, end: time, note: text },
  (db, u, d) => {
    valid(
      d.date <= day() && d.date >= u.date,
      'Use a working date through today',
    )
    hours(d.start, d.end)
    valid(
      !db.corrections.some(
        (r) => r.user === u.id && r.date === d.date && r.status === 'Pending',
      ),
      'Already pending',
    )
    notify(db, u.manager, 'Correction requested · ' + u.name)
    return add(db, 'corrections', { ...d, user: u.id, status: 'Pending' })
  },
)
function workdays(from, to) {
  valid(
    from <= to && from.slice(0, 4) === to.slice(0, 4),
    'Select dates in the same year',
  )
  const dates = []
  for (let d = from; d <= to; d = shift(d, 1))
    if (!weekend(d) && !holiday(d)) dates.push(d)
  valid(dates.length, 'No working days selected')
  return dates
}
function available(db, user, dates) {
  valid(
    !db.attendance.some(
      (r) => r.user === user && dates.includes(r.date) && r.status !== 'Absent',
    ),
    'Attendance already recorded',
  )
}
register(
  'leave',
  'staff',
  { start: date, end: date, type: z.enum(['Annual', 'Sick']), note: text },
  (db, u, d) => {
    valid(d.start >= day(), 'Choose today or a future date')
    const dates = workdays(d.start, d.end)
    available(db, u.id, dates)
    const others = db.leaves.filter(
      (r) =>
        r.user === u.id &&
        r.status !== 'Rejected' &&
        r.start.slice(0, 4) === d.start.slice(0, 4),
    )
    valid(
      !others.some((r) => r.dates.some((date) => dates.includes(date))),
      'Overlapping request',
    )
    valid(
      others
        .filter((r) => r.type === d.type)
        .reduce((n, r) => n + r.dates.length, dates.length) <=
        (d.type === 'Annual' ? 14 : 10),
      'Insufficient leave balance',
    )
    notify(db, u.manager, 'Leave requested · ' + u.name)
    return add(db, 'leaves', { ...d, user: u.id, dates, status: 'Pending' })
  },
)
register(
  'decision',
  ['Manager', 'HR'],
  {
    table: z.enum(['leaves', 'corrections']),
    id: text,
    status: z.enum(['Approved', 'Rejected']),
    reason: text,
  },
  (db, u, d) => {
    const item = pick(db[d.table], d.id),
      person = pick(db.users, item.user)
    ensure(team(u, person) && person.id !== u.id)
    valid(item.status === 'Pending', 'Request already reviewed')
    if (d.status === 'Approved') {
      if (item.dates) {
        available(db, item.user, item.dates)
        for (const date of item.dates) {
          const row =
            record(db, item.user, date) ||
            add(db, 'attendance', { date, user: item.user })
          row.status = 'Leave'
        }
      } else {
        const row =
          record(db, item.user, item.date) ||
          add(db, 'attendance', { date: item.date, user: item.user })
        valid(row.status !== 'Leave', 'Approved leave')
        item.before = { ...row }
        Object.assign(row, hours(item.start, item.end), {
          start: item.start,
          end: item.end,
          status: status(item.start),
        })
      }
    }
    notify(db, item.user, d.status + ' · ' + d.reason)
    return Object.assign(item, {
      status: d.status,
      reason: d.reason,
      reviewer: u.id,
    })
  },
)
register(
  'task',
  ['Manager'],
  {
    title: text,
    user: text,
    due: date,
    priority: z.enum(['Normal', 'High', 'Urgent']),
    link: z.string().max(100),
    repeat: z.enum(['Once', 'Weekly', 'Monthly']).default('Once'),
    dependency: z.string().max(80).default(''),
    subtasks: z.string().max(500).default(''),
  },
  (db, u, d) => {
    const person = pick(db.users, d.user)
    ensure(same(u, person) && staff(person) && person.status === 'Active')
    if (d.dependency)
      valid(
        pick(db.tasks, d.dependency).branch === person.branch,
        'Dependency must be in the same branch',
      )
    notify(db, d.user, 'New task · ' + d.title)
    return add(db, 'tasks', {
      ...d,
      branch: person.branch,
      status: 'To do',
      notes: [],
    })
  },
)
register(
  'progress',
  ['Manager', 'HR', 'Sales', 'Employee', 'Accountant', 'Property', 'Marketing'],
  {
    id: text,
    status: z.enum(['To do', 'Doing', 'Review', 'Done']),
    note: text,
  },
  (db, u, d) => {
    const task = pick(db.tasks, d.id)
    const manager = can(u, 'Manager') && same(u, task)
    ensure(
      manager ||
        (task.user === u.id && d.status !== 'Done' && task.status !== 'Done'),
    )
    valid(task.status !== 'Done', 'Task already complete')
    if (d.status === 'Done') {
      if (task.dependency)
        valid(
          pick(db.tasks, task.dependency).status === 'Done',
          'Complete the dependency first',
        )
      if (task.repeat && task.repeat !== 'Once') {
        const due =
          task.repeat === 'Weekly'
            ? shift(task.due, 7)
            : require('./core').month(task.due, 1)
        add(db, 'tasks', {
          title: task.title,
          user: task.user,
          due,
          branch: task.branch,
          repeat: task.repeat,
          priority: task.priority,
          notes: [],
          status: 'To do',
          subtasks: task.subtasks,
        })
      }
    }
    task.notes.push(u.name + ' · ' + d.note)
    task.status = d.status
    notify(db, manager ? task.user : u.manager, task.title + ' · ' + d.status)
    return task
  },
)
module.exports = { hours, holiday, weekend, workdays }
