import { useEffect, useRef, useState } from 'react';
import { drawPseudoQR } from '../../lib/pseudoQR.js';

export default function QRCode({ seed, link }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (failed && ref.current) drawPseudoQR(ref.current, seed);
  }, [failed, seed]);

  if (failed) return <canvas ref={ref} style={{ width: '100%', maxWidth: 148, borderRadius: 10 }} />;

  const src =
    'https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=6&data=' + encodeURIComponent(link + '?src=qr');
  return (
    <img
      src={src}
      onError={() => setFailed(true)}
      alt="QR code"
      id="shQR"
      style={{ width: 148, height: 148, border: '1.5px solid var(--ink)', borderRadius: 10 }}
    />
  );
}
