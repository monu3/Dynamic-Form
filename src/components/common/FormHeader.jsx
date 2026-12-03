import { Icon } from '../../lib/icons.jsx';

export default function FormHeader({ form, editable = false, flush = false, onTitleClick }) {
  return (
    <div className={'form-header' + (flush ? ' flush' : '')}>
      <div className="form-header-body">
        <h2 className="form-header-title">
          <span>{form.name}</span>
          {editable ? (
            <button
              type="button"
              className="form-title-edit"
              title="Edit form title"
              aria-label="Edit form title"
              onClick={(e) => {
                e.stopPropagation();
                if (onTitleClick) onTitleClick();
              }}
            >
              <Icon name="pen" size={15} />
            </button>
          ) : null}
        </h2>
        {form.desc ? <p className="form-header-desc">{form.desc}</p> : null}
        <p className="form-header-req"><span>*</span>Indicates required question.</p>
      </div>
    </div>
  );
}
