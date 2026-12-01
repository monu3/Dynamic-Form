import { useEffect, useState } from 'react';
import { useApp } from '../store/store.js';
import ConfirmModal from './modals/ConfirmModal.jsx';
import ShareModal from './modals/ShareModal.jsx';
import UpgradeGate from './modals/UpgradeGate.jsx';
import PlanRequestModal from './modals/PlanRequestModal.jsx';
import AddAdminModal from './modals/AddAdminModal.jsx';
import TemplatesModal from './modals/TemplatesModal.jsx';
import FilePreviewModal from './modals/FilePreviewModal.jsx';

function renderModal(current, close) {
  switch (current.type) {
    case 'confirm':
      return <ConfirmModal props={current.props} close={close} />;
    case 'share':
      return <ShareModal props={current.props} close={close} />;
    case 'upgrade':
      return <UpgradeGate close={close} />;
    case 'planRequest':
      return <PlanRequestModal props={current.props} close={close} />;
    case 'addAdmin':
      return <AddAdminModal close={close} />;
    case 'templates':
      return <TemplatesModal close={close} />;
    case 'file':
      return <FilePreviewModal props={current.props} close={close} />;
    default:
      return null;
  }
}

export default function ModalHost() {
  const app = useApp();
  const modal = app.state.modal;
  const [current, setCurrent] = useState(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (modal) {
      setCurrent(modal);
      const raf = requestAnimationFrame(() => setOn(true));
      return () => cancelAnimationFrame(raf);
    }
    setOn(false);
    const t = setTimeout(() => setCurrent(null), 200);
    return () => clearTimeout(t);
  }, [modal]);

  if (!current) return null;
  const close = () => app.closeModal();

  return (
    <div
      className={'mov' + (on ? ' on' : '')}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className={'modal' + (current.type === 'file' ? ' modal-wide' : '')}>{renderModal(current, close)}</div>
    </div>
  );
}
