const { base } = require('./fixtures')
const { day, shift, month, staff } = require('./core')
const { weekend, holiday } = require('./people')
const { allocate, schedule } = require('./commerce')
function seed(today = day()) {
  const db = base(today),
    users = db.users,
    people = users.filter(staff)
  for (let i = 0; i < 40; i++) {
    const rent = i >= 28,
      branch = i % 2 ? 'Uttara' : 'Dhanmondi',
      area = 1050 + (i % 7) * 185
    const status =
      i < 8
        ? 'Sold'
        : i < 12
          ? 'Reserved'
          : i >= 28 && i < 36
            ? 'Rented'
            : 'Available'
    const project = i % 2 ? 'Uttara Grove' : 'Lakeview Residences'
    db.properties.push({
      id: 'U' + i,
      name:
        i === 12
          ? 'Dhanmondi A-402'
          : project + ' ' + (i % 2 ? 'B' : 'A') + '-' + (201 + i),
      branch,
      mode: rent ? 'Rent' : 'Buy',
      area,
      price:
        i === 12
          ? 8000000
          : rent
            ? i === 31
              ? 35000
              : 35000 + (i % 3) * 3000
            : area * 6200,
      beds: i % 4 === 3 ? 0 : 2 + (i % 3),
      baths: 2,
      category: ['Apartment', 'Villa', 'House', 'Office'][i % 4],
      image: i % 4,
      project,
      building: i % 2 ? 'B' : 'A',
      floor: String(2 + Math.floor(i / 4)),
      address: branch + ', Dhaka',
      amenities: 'Parking, lift, rooftop garden',
      history: [],
      owner: i % 4 === 3 ? 'EF109' : 'Owner-' + (i % 3),
      date: shift(today, -420),
      status,
      featured: i === 12,
      launch: i % 3 === 0,
      published: true,
    })
  }
  for (let i = 0; i < 12; i++)
    db.customers.push({
      id: 'C' + i,
      name: [
        'Fahim Ahmed',
        'Sadia Karim',
        'Mushfiq Ali',
        'Nina Haque',
        'Hasib Khan',
        'Anika Mir',
        'Sara Hossain',
        'Omar Ali',
        'Adil Hasan',
        'Tamanna Islam',
        'Rakib Ali',
        'Maya Rahman',
      ][i],
      email: 'contact' + i + '@example.com',
      phone: '',
      branch: db.properties[i].branch,
      date: shift(today, -400),
    })
  for (let i = 0; i < 36; i++) {
    const p = db.properties[i],
      customer = db.customers[i === 31 ? 7 : i % 12],
      agent = i % 2 ? 'EF122' : 'EF104'
    const rent = i >= 28,
      closed = i < 8,
      held = i >= 8 && i < 12
    const start = closed
      ? month(today, -(i === 6 || i === 7 ? 1 : 11 - i))
      : rent
        ? month(today, i === 29 ? -11 : -5)
        : shift(today, -1)
    const l = {
      id: 'L' + i,
      branch: p.branch,
      agent,
      name: customer.name,
      email: customer.email,
      customer: customer.id,
      unit: p.id,
      amount: p.price,
      source: ['Website', 'Referral', 'Walk-in'][i % 3],
      date: shift(start, -3),
      next: shift(today, i % 6),
      status: closed
        ? 'Won'
        : held || rent
          ? 'Booked'
          : ['Offer', 'New', 'Contacted', 'Visit'][i % 4],
      approved: closed || held || rent,
      notes: ['Interested in ' + p.name],
    }
    db.leads.push(l)
    if (!closed && !held && !rent) continue
    const deposit = rent ? p.price : Math.floor(p.price / 10),
      total = rent ? p.price * 13 : p.price
    const c = {
      id: 'A' + i,
      unit: p.id,
      agent,
      customer: customer.id,
      lead: l.id,
      mode: p.mode,
      name: l.name,
      branch: p.branch,
      date: start,
      start,
      end: month(start, 12),
      rate: p.price,
      deposit,
      total,
      dues: schedule(total, deposit, 12, start, rent),
      status: closed ? 'Settled' : held ? 'Confirmed' : 'Active',
    }
    if (i === 6) c.client = 'EF107'
    if (i === 31) c.client = 'EF108'
    if (closed) {
      c.closed = i === 6 ? today.slice(0, 8) + '01' : month(start, 1)
      c.commission = Math.round(total / 100)
    }
    db.contracts.push(c)
    if (held) continue
    const due = c.dues.filter((r) => r.date <= today)
    const rows = closed ? [{ date: c.closed, amount: total }] : due
    for (const [j, r] of rows.entries()) {
      if (i === 31 && j === rows.length - 1) continue
      const amount = i === 30 && j === rows.length - 1 ? 15000 : r.amount
      allocate(c, amount)
      const id = 'R' + i + '-' + j
      db.payments.unshift({
        id,
        reference: id,
        date: r.date,
        contract: c.id,
        branch: c.branch,
        method: 'Bank',
        amount,
        deposit: rent && !j ? deposit : 0,
        status: 'Verified',
        user: 'EF101',
      })
    }
  }
  for (let i = 0; i < 24; i++)
    db.expenses.push({
      id: 'E' + i,
      branch: db.properties[i].branch,
      date: month(today, -Math.floor(i / 2)),
      title: i % 2 ? 'Office rent' : 'Site maintenance',
      amount: 18000 + i * 975,
    })
  for (const [i, u] of people.entries()) {
    for (let d = month(today, -13), j = 0; d < today; d = shift(d, 1), j++) {
      if (weekend(d)) continue
      const n = j + i * 7
      const status = holiday(d)
        ? 'Holiday'
        : n % 43 === 0
          ? 'Absent'
          : n % 73 === 0
            ? 'Leave'
            : n % 31 === 0
              ? 'Half-day'
              : n % 9 === 0
                ? 'Late'
                : 'Present'
      const worked = ['Late', 'Present', 'Half-day'].includes(status)
      const punch = worked
        ? {
            start: status === 'Late' ? '09:20' : '09:00',
            end: status === 'Half-day' ? '13:00' : '18:00',
            hours: status === 'Half-day' ? 4 : status === 'Late' ? 7.7 : 8,
            overtime: 0,
          }
        : {}
      db.attendance.push({ date: d, user: u.id, status, ...punch })
      if (status === 'Leave')
        db.leaves.push({
          id: u.id + d,
          date: d,
          user: u.id,
          start: d,
          end: d,
          dates: [d],
          type: 'Annual',
          note: 'Family visit',
          status: 'Approved',
        })
    }
  }
  db.owners = [
    { id: 'EF109', name: 'Maliha Noor' },
    ...['Ishrat Ahmed', 'Tareq Islam', 'Shakib Hossain'].map((name, i) => ({
      name,
      id: 'Owner-' + i,
    })),
  ]
  const missing = db.attendance.findLast((r) => r.user === 'EF105' && r.end)
  delete missing.end
  delete missing.hours
  db.corrections.push({
    id: 'fix',
    user: 'EF105',
    date: missing.date,
    start: '09:00',
    end: '18:00',
    note: 'Missed checkout',
    status: 'Pending',
  })
  let next = shift(today, 7)
  while (weekend(next) || holiday(next)) next = shift(next, 1)
  for (const u of people.slice(10, 16))
    db.leaves.unshift({
      id: 'request' + u.id,
      user: u.id,
      date: today,
      start: next,
      end: next,
      dates: [next],
      note: 'Personal appointment',
      type: 'Annual',
      status: 'Pending',
    })
  for (let i = 0; i < 30; i++) {
    const u = people[i % people.length]
    db.tasks.push({
      id: 'T' + i,
      user: u.id,
      branch: u.branch,
      date: shift(today, -6),
      due: shift(today, (i % 10) - 3),
      priority: i % 2 ? 'Normal' : 'High',
      status: ['To do', 'Doing', 'Review', 'Done'][i % 4],
      title:
        [
          'Prepare viewing',
          'Review lease',
          'Verify photos',
          'Confirm handover',
          'Call buyer',
        ][i % 5] +
        ' · ' +
        db.properties[i].name,
      notes: [],
    })
  }
  db.activity = db.payments.slice(0, 18).map((r) => ({
    id: 'event' + r.id,
    actor: users[0].name,
    branch: r.branch,
    date: r.date,
    title: 'Payment verified',
    ref: r.id,
  }))
  db.extras = [
    {
      kind: 'Repair',
      title: 'Kitchen tap inspection',
      note: 'Please inspect the loose fitting',
      unit: 'U31',
      creator: 'EF108',
      branch: 'Uttara',
    },
    {
      kind: 'Budget',
      title: 'Lakeview maintenance',
      amount: 350000,
      creator: 'EF102',
      branch: 'Dhanmondi',
    },
    {
      kind: 'Asset',
      title: 'Laptop EF-L03',
      creator: 'EF103',
      branch: 'Dhanmondi',
      user: 'EF105',
    },
    {
      kind: 'Article',
      title: 'A first visit to Dhanmondi',
      note: 'Compare daylight, parking and the walk to the lake before choosing a floor.',
      creator: 'EF111',
      branch: 'Dhanmondi',
    },
    {
      kind: 'Milestone',
      title: 'Interior finishes',
      amount: 85,
      unit: 'U12',
      creator: 'EF112',
      branch: 'Dhanmondi',
    },
  ].map((r, i) => ({
    id: 'X' + i,
    date: today,
    due: shift(today, 10),
    status: 'Pending',
    ...r,
  }))
  return db
}
module.exports = { seed }
