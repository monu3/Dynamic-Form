// Ready-made field sets. IDs are replaced when the form is created.
const f = (type, label, extra = {}) => ({ id: 'tpl', type, label, required: false, ...extra });

export const TEMPLATES = [
  {
    id: 'contact',
    name: 'Contact & Enquiry',
    desc: 'A short enquiry form for your website or Facebook page.',
    accent: '#2B50FF',
    submitNote: 'Thanks — we will get back to you within one working day.',
    fields: [
      f('section', 'Your details'),
      f('text', 'Full name', { required: true, ph: 'e.g. Sita Sharma' }),
      f('email', 'Email', { required: true, ph: 'you@example.com' }),
      f('phone', 'Phone', { ph: '98XXXXXXXX' }),
      f('select', 'What is this about?', { required: true, options: ['General question', 'Pricing', 'Support', 'Partnership'] }),
      f('longtext', 'Message', { required: true, hint: 'Tell us what you need.' }),
      f('checkbox', 'How should we reply?', { options: ['Email', 'Phone', 'WhatsApp'] })
    ]
  },
  {
    id: 'rsvp',
    name: 'Event RSVP',
    desc: 'Collect attendance, guest count and meal preferences.',
    accent: '#0E8A5F',
    submitNote: 'Your RSVP is confirmed. See you there!',
    fields: [
      f('section', 'Event RSVP'),
      f('text', 'Full name', { required: true }),
      f('email', 'Email', { required: true }),
      f('phone', 'Phone', { required: true }),
      f('radio', 'Will you attend?', { required: true, options: ['Yes', 'No', 'Maybe'] }),
      f('number', 'Number of guests', { min: 0, max: 10 }),
      f('checkbox', 'Meal preference', { options: ['Vegetarian', 'Vegan', 'Halal', 'No preference'] }),
      f('longtext', 'Anything we should know?')
    ]
  },
  {
    id: 'job',
    name: 'Job Application',
    desc: 'Screening form with CV upload and portfolio link.',
    accent: '#FF4E1F',
    submitNote: 'Application received. We review every submission.',
    fields: [
      f('section', 'Application'),
      f('text', 'Full name', { required: true }),
      f('email', 'Email', { required: true }),
      f('phone', 'Phone', { required: true }),
      f('url', 'Portfolio or LinkedIn', { ph: 'https://' }),
      f('select', 'Role', { required: true, options: ['Designer', 'Developer', 'Marketing', 'Operations'] }),
      f('number', 'Years of experience', { min: 0, max: 50 }),
      f('file', 'CV / Resume', { required: true }),
      f('longtext', 'Why this role?', { required: true })
    ]
  },
  {
    id: 'feedback',
    name: 'Customer Feedback',
    desc: 'A five-question pulse survey that is quick to finish.',
    accent: '#C77800',
    submitNote: 'Thanks — your feedback goes straight to the team.',
    fields: [
      f('section', 'Quick pulse'),
      f('rating', 'How was your experience?', { required: true, max: 5 }),
      f('radio', 'What should we improve first?', { required: true, options: ['Speed', 'Design', 'Pricing', 'Support'] }),
      f('longtext', 'Anything else on your mind?'),
      f('toggle', 'Would you recommend us?'),
      f('email', 'Email (optional follow-up)', { ph: 'you@example.com' })
    ]
  },
  {
    id: 'workshop',
    name: 'Workshop Registration',
    desc: 'Registration with ticket type, dietary needs and payment note.',
    accent: '#7A3DFF',
    submitNote: 'Seat reserved. We will email the joining details.',
    fields: [
      f('section', 'Register'),
      f('text', 'Full name', { required: true }),
      f('email', 'Email', { required: true }),
      f('phone', 'Phone', { required: true }),
      f('select', 'Ticket type', { required: true, options: ['General', 'Student', 'VIP'] }),
      f('number', 'Seats', { min: 1, max: 10 }),
      f('checkbox', 'Dietary needs', { options: ['Vegetarian', 'Vegan', 'Halal', 'None'] }),
      f('longtext', 'Accessibility or other notes')
    ]
  },
  {
    id: 'booking',
    name: 'Booking / Order',
    desc: 'Simple order or service booking with delivery details.',
    accent: '#0B7A75',
    submitNote: 'Booking received — we will confirm availability shortly.',
    fields: [
      f('section', 'Booking details'),
      f('text', 'Full name', { required: true }),
      f('phone', 'Phone', { required: true }),
      f('email', 'Email', { required: true }),
      f('select', 'Item or service', { required: true, options: ['Service A', 'Service B', 'Custom'] }),
      f('number', 'Quantity', { min: 1, max: 100 }),
      f('address', 'Delivery address'),
      f('date', 'Preferred date'),
      f('longtext', 'Notes')
    ]
  }
];
