import { useApp } from '../store/store.js';
import { Icon } from '../lib/icons.jsx';

export default function Suspended() {
  const app = useApp();
  return (
    <div className="fill" style={{ justifyContent: 'center' }}>
      <div className="fcard" style={{ maxWidth: 520, textAlign: 'center', padding: '52px 30px' }}>
        <div className="stamp" style={{ color: 'var(--danger)' }}>
          SUSPENDED
        </div>
        <h2 className="ftitle" style={{ marginTop: 22 }}>
          Account paused
        </h2>
        <p className="fdesc" style={{ margin: '10px auto 0' }}>
          The workspace superuser suspended your account. Your forms are paused and links are not collecting
          responses. Reach out to support to get reactivated.
        </p>
        <button className="btn btn-dark" style={{ marginTop: 24 }} onClick={() => app.logout()}>
          <Icon name="out" /> Sign out
        </button>
      </div>
    </div>
  );
}
