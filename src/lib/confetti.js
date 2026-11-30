/* the demo calls confetti() on submit but never defined it — small burst so the success screen works */
export function confetti() {
  const cols = ['#FF4E1F', '#2B50FF', '#0E8A5F', '#FFC53D', '#191A1E'];
  for (let i = 0; i < 46; i++) {
    const p = document.createElement('i');
    const s = 6 + Math.random() * 7;
    p.style.cssText =
      'position:fixed;left:50%;top:42%;width:' +
      s +
      'px;height:' +
      s * 0.55 +
      'px;background:' +
      cols[i % cols.length] +
      ';z-index:140;pointer-events:none;border-radius:2px';
    document.body.appendChild(p);
    const a = Math.random() * Math.PI * 2;
    const v = 140 + Math.random() * 260;
    if (p.animate) {
      p.animate(
        [
          { transform: 'translate(0,0) rotate(0)', opacity: 1 },
          {
            transform:
              'translate(' +
              Math.cos(a) * v +
              'px,' +
              (Math.sin(a) * v + 260) +
              'px) rotate(' +
              (Math.random() * 720 - 360) +
              'deg)',
            opacity: 0
          }
        ],
        { duration: 1100 + Math.random() * 700, easing: 'cubic-bezier(.15,.7,.3,1)' }
      ).onfinish = () => p.remove();
    } else setTimeout(() => p.remove(), 1500);
  }
}
