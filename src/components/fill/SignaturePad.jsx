import { useEffect, useRef } from 'react';
import { Icon } from '../../lib/icons.jsx';

export default function SignaturePad({ fd, value, onChange }) {
  const cvRef = useRef(null);
  const drawing = useRef(false);
  const last = useRef([0, 0]);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const cv = cvRef.current;
    if (!cv) return;
    cv.width = cv.offsetWidth;
    cv.height = 150;
    const ctx = cv.getContext('2d');
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#191A1E';

    const pos = (e) => {
      const r = cv.getBoundingClientRect();
      const p = e.touches ? e.touches[0] : e;
      return [p.clientX - r.left, p.clientY - r.top];
    };
    const down = (e) => {
      drawing.current = true;
      last.current = pos(e);
    };
    const move = (e) => {
      if (!drawing.current) return;
      const [x, y] = pos(e);
      ctx.beginPath();
      ctx.moveTo(last.current[0], last.current[1]);
      ctx.lineTo(x, y);
      ctx.stroke();
      last.current = [x, y];
    };
    const up = () => {
      if (drawing.current) {
        drawing.current = false;
        onChangeRef.current(cv.toDataURL());
      }
    };
    const touchStart = (e) => {
      down(e);
      e.preventDefault();
    };
    const touchMove = (e) => {
      move(e);
      e.preventDefault();
    };

    cv.addEventListener('mousedown', down);
    cv.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    cv.addEventListener('touchstart', touchStart, { passive: false });
    cv.addEventListener('touchmove', touchMove, { passive: false });
    cv.addEventListener('touchend', up);
    return () => {
      cv.removeEventListener('mousedown', down);
      cv.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
      cv.removeEventListener('touchstart', touchStart);
      cv.removeEventListener('touchmove', touchMove);
      cv.removeEventListener('touchend', up);
    };
  }, []);

  useEffect(() => {
    if (!value) {
      const cv = cvRef.current;
      if (cv) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
    }
  }, [value]);

  const clear = () => {
    const cv = cvRef.current;
    if (cv) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
    onChange('');
  };

  return (
    <>
      <div className="sig-wrap">
        <canvas ref={cvRef} height="150" style={{ width: '100%' }} />
      </div>
      <div className="row" style={{ marginTop: 8, justifyContent: 'space-between' }}>
        <span className="hint">Sign with mouse or finger.</span>
        <button type="button" className="btn btn-ghost sm" onClick={clear}>
          Clear
        </button>
      </div>
      <input type="hidden" name={fd.id} value={value || ''} readOnly />
    </>
  );
}
