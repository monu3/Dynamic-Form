export default function FormHeader({ form, owner, editable = false, flush = false, onHeaderClick }) {
  const theme = form.theme || {};
  const bannerImage = theme.headerImage || owner?.bannerImage || '';
  const fallback = editable && !bannerImage ? 'Click to Edit Header' : '';
  const headerText = theme.headerText || fallback;

  return (
    <div className="form-header" style={flush ? { margin: '-18px -18px 18px' } : undefined}>
      <div
        className={
          "form-header-banner hs-" + (theme.headerStyle || "solid") +
          (bannerImage ? " has-image" : "") +
          (onHeaderClick ? " editable" : "")
        }
        onClick={onHeaderClick}
      >
        {bannerImage ? <img src={bannerImage} alt="" /> : null}
        {headerText ? <span>{headerText}</span> : null}
      </div>
      <div className="form-header-body">
        <h2 className="form-header-title">{form.name}</h2>
        {form.desc ? <p className="form-header-desc">{form.desc}</p> : null}
        <p className="form-header-req"><span>*</span>Indicates required question.</p>
      </div>
    </div>
  );
}
