import { Icon } from '../../lib/icons.jsx';

export default function ConfirmModal({ props, close }) {
  return (
    <>
      <div className="m-h">
        <h3 className="disp" style={{ fontSize: 19 }}>
          {props.title}
        </h3>
        <button className="ibtn" onClick={close}>
          <Icon name="x" />
        </button>
      </div>
      <div className="m-b">
        <p style={{ fontSize: 14.5, color: 'var(--mut)', lineHeight: 1.6 }}>{props.msg}</p>
      </div>
      <div className="m-f">
        <button className="btn btn-ghost" onClick={close}>
          Cancel
        </button>
        <button
          className="btn btn-danger"
          onClick={() => {
            close();
            props.onConfirm();
          }}
        >
          {props.label}
        </button>
      </div>
    </>
  );
}
