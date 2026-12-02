import { useState } from 'react';
import { Icon } from '../../lib/icons.jsx';

export default function PasswordInput({ className = 'inp', ...props }) {
  const [show, setShow] = useState(false);
  return (
    <div className="pw-wrap">
      <input {...props} className={className} type={show ? 'text' : 'password'} />
      <button
        type="button"
        className={'pw-eye' + (show ? ' on' : '')}
        aria-label={show ? 'Hide password' : 'Show password'}
        title={show ? 'Hide password' : 'Show password'}
        onClick={() => setShow((v) => !v)}
      >
        <Icon name={show ? 'eyeoff' : 'eye'} size={17} />
      </button>
    </div>
  );
}
