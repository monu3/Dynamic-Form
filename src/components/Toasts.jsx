import { useApp } from '../store/store.js';
import { Icon } from '../lib/icons.jsx';

export default function Toasts() {
  const app = useApp();
  return (
    <div id="toasts">
      {app.state.toasts.map((t) => (
        <div
          key={t.id}
          className={'tst' + (t.out ? ' out' : '')}
          style={{ '--tc': t.type === 'err' ? 'var(--danger)' : t.type === 'warn' ? 'var(--amber)' : 'var(--acc)' }}
        >
          {t.type === 'err' ? <Icon name="x" size={15} /> : t.type === 'warn' ? <Icon name="bolt" size={15} /> : <Icon name="check" size={15} />}
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}
