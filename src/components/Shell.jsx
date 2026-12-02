import { useApp } from '../store/store.js';
import { PLANS, money } from '../lib/plans.js';
import { ini } from '../lib/helpers.js';
import { Icon, Logo } from '../lib/icons.jsx';
import PlanBadge from './common/PlanBadge.jsx';

const TITLES = {
  home: 'Overview',
  forms: 'Form library',
  builder: 'Form builder',
  responses: 'Responses',
  plan: 'Subscription',
  settings: 'Organization',
  superhome: 'Overview',
  admins: 'Admin accounts',
  audit: 'Form audit',
  log: 'Activity'
};

const NAVS = {
  admin: [
    ['home', 'grid', 'Overview'],
    ['forms', 'doc', 'Forms'],
    ['builder', 'pen', 'Builder'],
    ['responses', 'inbox', 'Responses'],
    ['settings', 'users', 'Organization'],
    ['plan', 'card', 'My plan']
  ],
  super: [
    ['superhome', 'grid', 'Overview'],
    ['admins', 'users', 'Admins'],
    ['audit', 'shield', 'Form audit'],
    ['log', 'pulse', 'Activity']
  ]
};

export default function Shell({ view, children }) {
  const app = useApp();
  const { state } = app;
  const u = state.user;
  const sup = u.role === 'super';
  const nav = sup ? NAVS.super : NAVS.admin;

  let right = '';
  if (!sup) {
    const p = PLANS[u.plan];
    const nf = state.db.forms.filter((f) => f.ownerId === u.id).length;
    right = (
      <>
        <span className="chip" style={{ color: 'var(--acc)', borderColor: 'var(--acc)' }}>
          {p.name.toUpperCase()} PLAN
        </span>
        <span className="chip mono">
          {nf}/{p.forms === 999999 ? '∞' : p.forms} FORMS
        </span>
      </>
    );
  } else {
    const mrr = state.db.users
      .filter((a) => a.role === 'admin' && a.status === 'active')
      .reduce((s, a) => s + PLANS[a.plan].price, 0);
    right = (
      <span className="chip mono" style={{ color: 'var(--green)', borderColor: 'var(--green)' }}>
        MRR {money(mrr)}/MO
      </span>
    );
  }

  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">
          <Logo />
          <span>
            FOMO
            {sup ? (
              <small
                style={{
                  font: "700 9px 'JetBrains Mono'",
                  color: 'var(--green)',
                  letterSpacing: '.14em',
                  display: 'block'
                }}
              >
                SUPER
              </small>
            ) : null}
          </span>
        </div>
        <nav className="nav">
          {nav.map((n) => (
            <button
              key={n[0]}
              className={'nv' + (view === n[0] ? ' on' : '')}
              onClick={() => (n[0] === 'builder' ? app.ensureBuilder() : app.go(n[0]))}
            >
              <Icon name={n[1]} />
              <span>{n[2]}</span>
            </button>
          ))}
        </nav>
        <div className="side-foot">
          <div className="ucard">
            <span
              className="ava"
              style={{ width: 34, height: 34, fontSize: 12, background: 'hsl(' + u.hue + ' 60% 38%)' }}
            >
              {ini(u.name)}
            </span>
            <div className="un" style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 13,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}
              >
                {u.name}
              </div>
              <div
                className="mono"
                style={{
                  fontSize: 9.5,
                  color: 'var(--mut)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}
              >
                {sup ? 'ROOT ACCESS' : u.email}
              </div>
            </div>
            {sup ? <PlanBadge k="root" /> : <PlanBadge k={u.plan} />}
            <button
              className="ibtn sm"
              title="Sign out"
              onClick={() =>
                app.confirmBox(
                  'Sign out?',
                  'You will need to sign in again to access your workspace.',
                  'Sign out',
                  () => app.logout()
                )
              }
            >
              <Icon name="out" size={14} />
            </button>
          </div>
        </div>
      </aside>
      <main className="main">
        <div className="topbar">
          <div>
            <div className="eyebrow">{sup ? 'Superuser · Control room' : 'Workspace · Admin'}</div>
            <div className="top-title">{TITLES[view] || ''}</div>
          </div>
          <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
            {right}
          </div>
        </div>
        <div className="content" id="view">
          {children}
        </div>
      </main>
    </div>
  );
}
