import { useEffect } from 'react';
import { start } from './legacy/app.js';

/*
  The Formwright UI (login, dashboard, builder, responses, plans, superuser room and the
  public form page) is the demo's own code, mounted here unchanged. It talks to the Express
  API for everything (auth, data, plan limits). These three containers are the mount points
  the UI renders into.
*/
export default function App() {
  useEffect(() => {
    start();
  }, []);

  return (
    <>
      <div id="app"></div>
      <div className="dr" id="drawer" hidden></div>
      <div id="toasts"></div>
    </>
  );
}
