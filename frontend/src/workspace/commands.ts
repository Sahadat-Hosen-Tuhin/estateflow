import type { Data, Row, Table } from './api'
type Choice = { id: string; name?: string }
type Field = string | Choice[] | string[]
export type Command = {
  label: string
  path: string
  fields: Record<string, Field>
  defaults: Record<string, unknown>
  fixed: Record<string, unknown>
}
export function commands(db: Data, table: Table, r?: Row) {
  const list: Command[] = []
  function action(
    label: string,
    path: string,
    fields: Command['fields'] = {},
    defaults: object = {},
    fixed: object = r ? { id: r.id } : {},
  ) {
    list.push({
      label,
      path,
      fields,
      defaults: { ...defaults },
      fixed: { ...fixed },
    })
  }
  const u = db.me,
    admin = u.role === 'Admin',
    manager = admin || u.role === 'Manager',
    hr = admin || u.role === 'HR'
  const editStock = manager || u.role === 'Property',
    sell = manager || u.role === 'Sales',
    finance = admin || u.role === 'Accountant'
  const branch = db.branches.filter((b) => admin || hr || b.id === u.branch)
  const staff = db.directory.filter((p) => !r?.branch || r.branch === p.branch)
  if (
    table === 'properties' &&
    editStock &&
    (!r || r.status === 'Available') &&
    (admin || !r || r.branch === u.branch)
  ) {
    action(
      r ? 'Edit draft' : 'Add property',
      'property',
      {
        name: 'text',
        branch,
        owner: db.owners,
        category: ['Apartment', 'Villa', 'House', 'Office'],
        mode: ['Buy', 'Rent'],
        price: 'number',
        beds: 'number',
        baths: 'number',
        area: 'number',
        image: ['0', '1', '2', '3'],
        project: 'text',
        building: 'text',
        floor: 'text',
        address: 'text',
        amenities: 'text',
        featured: 'checkbox',
        launch: 'checkbox',
      },
      r || { branch: u.branch, beds: 3, baths: 2, area: 1450 },
    )
    if (r) {
      if (admin) action(r.published ? 'Unpublish' : 'Publish', 'publish')
      action('Archive', 'archive')
    }
  }
  if (table === 'customers' && sell && r)
    action(
      'Edit customer',
      'customer',
      {
        name: 'text',
        email: 'email',
        phone: 'optional',
        budget: 'number',
        preferences: 'text',
      },
      r,
    )
  if (table === 'leads' && sell) {
    if (!r)
      action('New lead', 'lead', {
        name: 'text',
        email: 'email',
        phone: 'tel',
        unit: db.properties.filter(
          (p) =>
            p.published &&
            p.status === 'Available' &&
            (admin || p.branch === u.branch),
        ),
        source: ['Referral', 'Walk-in', 'Website'],
        note: 'text',
      })
    else if (!['Booked', 'Won'].includes(r.status)) {
      if (manager)
        action(
          'Assign',
          'assign',
          { agent: staff.filter((p) => p.role === 'Sales') },
          { agent: r.agent },
        )
      action(
        'Follow up',
        'follow',
        {
          status: ['Contacted', 'Visit', 'Offer', 'Lost'],
          next: 'date',
          amount: 'number',
          note: 'text',
        },
        { next: db.today, amount: r.amount || 0 },
      )
      if (r.status === 'Offer' && manager && !r.approved && r.offerBy !== u.id)
        action('Approve offer', 'approveOffer')
      const rent = db.properties.find((p) => p.id === r.unit)?.mode === 'Rent'
      if (r.approved && (!rent || manager))
        action(
          rent ? 'Start lease' : 'Reserve',
          'reserve',
          { start: 'date', deposit: 'number', count: 'number' },
          {
            start: db.today,
            deposit: rent ? r.amount : Math.round((r.amount || 0) / 10),
            count: 12,
          },
        )
    }
  }
  if (table === 'contracts' && r) {
    const options: Record<string, string[]> = {
      Held: ['Confirm', 'Cancel'],
      Confirmed: ['Settle', 'Cancel'],
      Active: ['Renew', 'Checkout'],
    }
    if (manager && options[r.status])
      action('Manage', 'contract', { action: options[r.status], note: 'text' })
    if (finance && ['Confirmed', 'Active'].includes(r.status))
      action(
        'Record payment',
        'payment',
        { amount: 'number', method: ['Cash', 'Bank'], reference: 'text' },
        { reference: 'EF-' + crypto.randomUUID().slice(0, 10) },
      )
  }
  if (
    table === 'payments' &&
    r &&
    (manager || finance) &&
    db.contracts.some(
      (c) => c.id === r.contract && ['Confirmed', 'Active'].includes(c.status),
    ) &&
    r.status !== 'Reversed' &&
    (r.status !== 'Review' || (finance && r.requester !== u.id))
  )
    action(
      r.status === 'Review' ? 'Approve reversal' : 'Request refund',
      'refund',
    )
  if (!r && table === 'expenses' && finance)
    action(
      'New expense',
      'expense',
      { title: 'text', amount: 'number', branch },
      { branch: u.branch },
    )
  if (!r && table === 'branches' && admin)
    action('New branch', 'branch', { name: 'text' })
  if (
    table === 'users' &&
    hr &&
    r?.id !== u.id &&
    (admin || !r || r.role === 'Employee')
  ) {
    action(
      r ? 'Edit employee' : 'Add employee',
      'employee',
      {
        name: 'text',
        email: 'email',
        title: 'text',
        department: 'text',
        branch,
        role: admin
          ? [
              'Employee',
              'Sales',
              'Manager',
              'HR',
              'Admin',
              'Accountant',
              'Property',
              'Marketing',
            ]
          : ['Employee'],
        manager: [
          { id: '', name: 'No manager' },
          ...db.directory.filter(
            (p) => ['Manager', 'Admin'].includes(p.role!) && p.id !== r?.id,
          ),
        ],
        status: ['Active', 'Inactive'],
      },
      r || { branch: u.branch },
    )
  }
  if (table === 'attendance' && !r) {
    const today = db.attendance.find(
      (p) => p.user === u.id && p.date === db.today,
    )
    if (!today || today.status === 'Holiday' || (today.start && !today.end))
      action(
        today?.start ? 'Check out' : 'Check in',
        'punch',
        {},
        {},
        { action: today?.start ? 'Out' : 'In' },
      )
  }
  if (table === 'corrections' && !r)
    action(
      'Request correction',
      'correction',
      { date: 'date', start: 'time', end: 'time', note: 'text' },
      { date: db.today, start: '09:00', end: '18:00' },
    )
  if (table === 'leaves' && !r)
    action('Request leave', 'leave', {
      type: ['Annual', 'Sick'],
      start: 'date',
      end: 'date',
      note: 'text',
    })
  if (
    ['corrections', 'leaves'].includes(table) &&
    r?.status === 'Pending' &&
    (manager || hr) &&
    r.user !== u.id
  )
    action(
      'Review',
      'decision',
      { status: ['Approved', 'Rejected'], reason: 'text' },
      {},
      { id: r.id, table },
    )
  if (table === 'tasks') {
    if (!r && manager)
      action(
        'Assign task',
        'task',
        {
          title: 'text',
          user: staff,
          due: 'date',
          priority: ['Normal', 'High', 'Urgent'],
          link: 'optional',
          repeat: ['Once', 'Weekly', 'Monthly'],
          dependency: [
            { id: '', name: 'None' },
            ...db.tasks.map((t) => ({ id: t.id, name: t.title })),
          ],
          subtasks: 'optional',
        },
        { due: db.today },
      )
    if (
      r &&
      r.status !== 'Done' &&
      (manager || r.user === u.id) &&
      u.role !== 'Auditor'
    )
      action(
        'Update',
        'progress',
        {
          status: manager
            ? ['To do', 'Doing', 'Review', 'Done']
            : ['To do', 'Doing', 'Review'],
          note: 'text',
        },
        r,
      )
  }
  if (!r && table === 'announcements' && hr)
    action('Post notice', 'announce', { title: 'text', branch })
  if (table === 'alerts' && r?.status === 'Unread')
    action('Mark read', 'markRead')
  if (table === 'extras') {
    if (!r)
      for (const kind of db.kinds) {
        const fields: Command['fields'] = {
          title: 'text',
          note: 'text',
          due: 'date',
        }
        if (
          ['Payroll', 'Promotion', 'Onboarding', 'Asset', 'Review'].includes(
            kind,
          )
        )
          fields.user = db.directory
        if (
          [
            'Saved',
            'Milestone',
            'Handover',
            'Repair',
            'Appointment',
            'Document',
          ].includes(kind)
        )
          fields.unit = db.properties.filter((p) => {
            if (kind === 'Repair' && u.role === 'Tenant')
              return db.contracts.some(
                (c) => c.unit === p.id && c.status === 'Active',
              )
            if (kind === 'Handover') return p.status === 'Sold'
            if (['Saved', 'Appointment'].includes(kind))
              return (
                p.status === 'Available' &&
                (admin ||
                  ['Customer', 'Tenant'].includes(u.role!) ||
                  p.branch === u.branch)
              )
            return admin || p.branch === u.branch
          })
        if (
          ['Payroll', 'Budget', 'Quote', 'Campaign', 'Milestone'].includes(kind)
        )
          fields.amount = 'number'
        if (admin && ['Vendor', 'Budget', 'Quote', 'Campaign'].includes(kind))
          fields.branch = branch
        if (kind === 'Candidate' || kind === 'Newsletter')
          fields.email = 'email'
        if (kind === 'Payroll') {
          fields.bonus = 'number'
          fields.deduction = 'number'
        }
        action(
          '+ ' + kind,
          'extra',
          fields,
          { due: db.today, bonus: 0, deduction: 0 },
          { kind },
        )
      }
    if (r?.review && r.kind === 'Repair') {
      const vendors = db.extras
        .filter(
          (x) =>
            x.kind === 'Vendor' &&
            x.status === 'Approved' &&
            x.branch === r.branch,
        )
        .map((x) => ({ id: x.id, name: x.title }))
      if (vendors.length)
        action(
          'Schedule inspection',
          'inspection',
          { vendor: vendors, due: 'date' },
          { due: r.due },
        )
    }
    if (r?.review)
      action(
        (
          {
            Asset: 'Return asset',
            Saved: 'Remove favorite',
            Document: 'Archive',
            Candidate: 'Hire',
            Repair: 'Close repair',
            Ticket: 'Resolve ticket',
            Article: 'Publish',
            FAQ: 'Publish',
            Testimonial: 'Publish',
          } as Record<string, string>
        )[r.kind!] || 'Approve / complete',
        'resolve',
        r.kind === 'Repair'
          ? { note: 'text', cost: 'number' }
          : { note: 'text' },
      )
  }
  return list
}
