const { roles, day, shift, staff } = require('./core')
const branches = ['Dhanmondi', 'Uttara']
const names = [
  'SH Tuhin',
  'Rafi Karim',
  'Nadia Hasan',
  'Tanvir Khan',
  'Farah Islam',
  'Arif Ahmed',
  'Sara Hossain',
  'Omar Ali',
  'Maliha Noor',
  'Hasan Kabir',
  'Anika Chowdhury',
  'Imran Alam',
  'Tania Akter',
  'Rashed Azad',
  'Nabila Haque',
  'Asif Iqbal',
  'Raisa Anwar',
  'Nabil Karim',
  'Sami Rahman',
  'Nusrat Jahan',
  'Abir Hasan',
  'Ayesha Noor',
  'Sadia Khan',
  'Rafiq Islam',
  'Rima Shah',
  'Abrar Ali',
  'Ayan Sen',
  'Mira Saha',
]
function base(today = day()) {
  const db = Object.fromEntries(
    'branches users sessions alerts activity properties leads customers contracts payments expenses attendance leaves corrections tasks announcements extras'
      .split(' ')
      .map((k) => [k, []]),
  )
  db.branches = branches.map((name) => ({ id: name, name }))
  db.users = names.map((name, i) => {
    const role =
      roles[i] || (i === 12 ? 'Manager' : i % 3 ? 'Employee' : 'Sales')
    const branch = i === 12 || i === 7 || i > 17 ? 'Uttara' : 'Dhanmondi'
    return {
      id: 'EF' + (101 + i),
      name,
      role,
      branch,
      email:
        (roles[i] ? role.toLowerCase() : 'staff' + i) + '@estateflow.example',
      status: 'Active',
      manager:
        i === 0
          ? ''
          : role === 'Manager'
            ? 'EF101'
            : branch === 'Uttara'
              ? 'EF113'
              : 'EF102',
      title: role,
      department: role === 'Sales' ? 'Sales' : 'Operations',
      date: shift(today, -520),
      target: role === 'Sales' ? 12000000 : 0,
    }
  })
  db.announcements.push({
    id: 'welcome',
    title: 'Saturday open house at Lakeview Residences',
    date: today,
    branch: 'Dhanmondi',
  })
  for (const u of db.users)
    db.alerts.push({
      id: 'welcome' + u.id,
      user: u.id,
      date: today,
      title: 'Welcome to your EstateFlow workspace',
      status: 'Unread',
    })
  return db
}
module.exports = { base }
