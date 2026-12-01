// Seeds the exact demo dataset (5 accounts, 5 forms, 10 responses, activity log).
//   npm run db:seed            -> demo data
//   npm run db:seed:minimal    -> only the superuser (uses SUPER_* from .env)
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const slugify = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

function seed(){const d=Date.now(),H=36e5,D=864e5;
const users=[
{id:'u_sup',role:'super',name:'Monu Siddiki',email:'super@fomo.app',pass:'super123',status:'active',hue:158,createdAt:d-200*D},
{id:'u_av',role:'admin',name:'Avery Chen',email:'avery@studio.co',pass:'demo123',plan:'pro',status:'active',hue:16,createdAt:d-90*D},
{id:'u_no',role:'admin',name:'Noah Patel',email:'noah@coastal.io',pass:'demo123',plan:'starter',status:'active',hue:210,createdAt:d-40*D},
{id:'u_mi',role:'admin',name:'Mira Solberg',email:'mira@loop.agency',pass:'demo123',plan:'scale',status:'active',hue:330,createdAt:d-120*D},
{id:'u_le',role:'admin',name:'Leo Marsh',email:'leo@bright.co',pass:'demo123',plan:'starter',status:'suspended',hue:45,createdAt:d-60*D}];
const forms=[
{id:'fw8a2',ownerId:'u_av',name:'Product Feedback — Q3',desc:'Quarterly pulse for beta users.',accent:'#FF4E1F',published:true,collecting:true,createdAt:d-12*D,submitNote:'Thanks — this goes straight to the product team.',
fields:[{id:'fb_s1',type:'section',label:'Product check-in',required:false},
{id:'fb_r1',type:'rating',label:'How was the experience this quarter?',required:true,max:5},
{id:'fb_rd',type:'radio',label:'What should we improve first?',required:true,options:['Speed','Design','Pricing','Support']},
{id:'fb_lt',type:'longtext',label:'Anything else on your mind?',required:false,hint:'Be blunt — we like it.'},
{id:'fb_tg',type:'toggle',label:'Would you recommend us to a friend?',required:false}]},
{id:'fw8b7',ownerId:'u_av',name:'Beta Waitlist',desc:'',accent:'#2B50FF',published:false,collecting:false,createdAt:d-2*D,submitNote:'',
fields:[{id:'fw_t2',type:'text',label:'Full name',required:true},{id:'fw_em',type:'email',label:'Work email',required:true},{id:'fw_co',type:'text',label:'Company',required:false}]},
{id:'fw9c1',ownerId:'u_no',name:'Coastal Run — Registration',desc:'October 12 · Harbor Park.',accent:'#0E8A5F',published:true,collecting:true,createdAt:d-20*D,submitNote:"You'll get a confirmation email within the hour.",
fields:[{id:'cr_nm',type:'text',label:'Full name',required:true},
{id:'cr_em',type:'email',label:'Email',required:true},
{id:'cr_ph',type:'phone',label:'Phone',required:false},
{id:'cr_dt',type:'date',label:'Preferred start date',required:true},
{id:'cr_sl',type:'select',label:'Ticket type',required:true,options:['General — $25','VIP — $80','Press (free)']},
{id:'cr_cx',type:'checkbox',label:'Diet preferences',required:false,options:['Vegetarian','Vegan','Halal','None']},
{id:'cr_fl',type:'file',label:'Allergy form (optional)',required:false}]},
{id:'fw9d3',ownerId:'u_mi',name:'NPS — Loop Agency',desc:'One question. No fluff.',accent:'#C77800',published:true,collecting:true,createdAt:d-30*D,submitNote:'',
fields:[{id:'np_nx',type:'slider',label:'How likely are you to recommend us? (0–10)',required:true},
{id:'np_lt',type:'longtext',label:'What drives that number?',required:false},
{id:'np_em',type:'email',label:'Email (optional follow-up)',required:false}]},
{id:'fw9e5',ownerId:'u_no',name:'Volunteer Sign-up',desc:'',accent:'#2B50FF',published:false,collecting:false,createdAt:d-1*D,submitNote:'',
fields:[{id:'vs_t3',type:'text',label:'Name',required:true},{id:'vs_em',type:'email',label:'Email',required:true}]}];
const responses=[
{id:'rs1',formId:'fw8a2',ts:d-2*H,source:'link',data:{fb_r1:'5',fb_rd:'Design',fb_tg:'true'}},
{id:'rs2',formId:'fw8a2',ts:d-5*H,source:'qr',data:{fb_r1:'4',fb_rd:'Speed',fb_lt:'Loading spinner is janky but fun.',fb_tg:'true'}},
{id:'rs3',formId:'fw8a2',ts:d-1*D-3*H,source:'link',data:{fb_r1:'3',fb_rd:'Pricing',fb_tg:'false'}},
{id:'rs4',formId:'fw9c1',ts:d-8*H,source:'link',data:{cr_nm:'Dana K',cr_em:'dana@kmail.com',cr_dt:'2025-10-12',cr_sl:'General — $25',cr_cx:['Vegetarian']}},
{id:'rs5',formId:'fw9c1',ts:d-1*D-5*H,source:'qr',data:{cr_nm:'Tom B',cr_em:'tom@bay.net',cr_ph:'+1 555 0134',cr_dt:'2025-10-13',cr_sl:'VIP — $80',cr_fl:{name:'allergies.pdf',size:182000}}},
{id:'rs6',formId:'fw9d3',ts:d-3*H,source:'link',data:{np_nx:'9',np_lt:'Fast turnarounds.',np_em:'jo@loop.agency'}},
{id:'rs7',formId:'fw9d3',ts:d-2*D,source:'link',data:{np_nx:'7',np_lt:'Pricing is a bit high for our team size.'}},
{id:'rs8',formId:'fw9c1',ts:d-3*D,source:'link',data:{cr_nm:'Ria S',cr_em:'ria@southmail.co',cr_dt:'2025-10-12',cr_sl:'Press (free)',cr_cx:['Halal']}},
{id:'rs9',formId:'fw8a2',ts:d-4*D,source:'link',data:{fb_r1:'5',fb_rd:'Support',fb_lt:'Ticket #4821 resolved in 20 min.',fb_tg:'true'}},
{id:'rs10',formId:'fw9d3',ts:d-5*D,source:'qr',data:{np_nx:'10',np_em:'amit@nord.io'}}];
const log=[
{ts:d-1*D,text:'Avery Chen published “Product Feedback — Q3”',actor:'u_av'},
{ts:d-2*D,text:'Noah Patel created form “Volunteer Sign-up”',actor:'u_no'},
{ts:d-3*D,text:'Superuser suspended Leo Marsh (trial abuse)',actor:'u_sup'},
{ts:d-5*D,text:'Mira Solberg upgraded from Pro to Scale',actor:'u_sup'},
{ts:d-6*D,text:'10 responses collected across 3 live forms',actor:'sys'}];
return{users,forms,responses,log}}

const prisma = new PrismaClient();
const demo = process.argv.includes('--demo');

async function main() {
  const hadUsers = (await prisma.user.count()) > 0;

  // Production default: only the superuser. Demo accounts are opt-in with --demo.
  if (!demo) {
    const email = (process.env.SUPER_EMAIL || 'super@fomo.app').toLowerCase();
    await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        id: 'u_sup', role: 'super', name: process.env.SUPER_NAME || 'Superuser', email,
        passwordHash: await bcrypt.hash(process.env.SUPER_PASSWORD || 'super123', 10),
        status: 'active', hue: 158
      }
    });
    console.log('Superuser ready:', email);
    return;
  }

  const { users, forms, responses, log } = seed();
  for (const u of users) {
    await prisma.user.upsert({
      where: { id: u.id },
      update: {},
      create: {
        id: u.id, role: u.role, name: u.name, email: u.email,
        orgName: u.role === 'admin' ? u.name : null,
        orgSlug: u.role === 'admin' ? slugify(u.email.split('@')[0]) : null,
        passwordHash: await bcrypt.hash(u.pass, 10),
        plan: u.plan ?? null, status: u.status, hue: u.hue, createdAt: new Date(u.createdAt)
      }
    });
  }
  for (const f of forms) {
    await prisma.form.upsert({
      where: { id: f.id },
      update: {},
      create: {
        id: f.id, ownerId: f.ownerId, name: f.name, slug: slugify(f.name), desc: f.desc, accent: f.accent,
        published: f.published, collecting: f.collecting, submitNote: f.submitNote,
        fields: f.fields, createdAt: new Date(f.createdAt)
      }
    });
  }
  await prisma.response.createMany({
    data: responses.map((r) => ({ id: r.id, formId: r.formId, ts: new Date(r.ts), source: r.source, data: r.data })),
    skipDuplicates: true
  });
  if (!hadUsers) {
    await prisma.log.createMany({
      data: log.map((l) => ({ ts: new Date(l.ts), text: l.text, actorId: l.actor === 'sys' ? null : l.actor }))
    });
  }
  console.log('Demo data seeded. Logins:\n  super@fomo.app / super123\n  avery@studio.co / demo123\n  noah@coastal.io / demo123\n  mira@loop.agency / demo123\n  leo@bright.co / demo123 (suspended)');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
