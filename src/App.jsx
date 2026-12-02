import { useEffect, useLayoutEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from './store/store.js';
import Login from './components/Login.jsx';
import Landing from './components/Landing.jsx';
import Contact from './components/Contact.jsx';
import ForcePasswordChange from './components/ForcePasswordChange.jsx';
import ResetPassword from './components/ResetPassword.jsx';
import Shell from './components/Shell.jsx';
import Suspended from './components/Suspended.jsx';
import Drawer from './components/Drawer.jsx';
import ModalHost from './components/ModalHost.jsx';
import Toasts from './components/Toasts.jsx';
import Home from './components/admin/Home.jsx';
import Forms from './components/admin/Forms.jsx';
import Responses from './components/admin/Responses.jsx';
import Plan from './components/admin/Plan.jsx';
import Organization from './components/admin/Organization.jsx';
import SuperHome from './components/super/Home.jsx';
import Admins from './components/super/Admins.jsx';
import Audit from './components/super/Audit.jsx';
import Log from './components/super/Log.jsx';
import Builder from './components/builder/Builder.jsx';
import Fill from './components/fill/Fill.jsx';

function RouterBridge({ app }) {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    app.setNavigator(navigate);
  }, [app, navigate]);

  useEffect(() => {
    if (app.state.booted) app.syncRoute(location.pathname);
  }, [app, app.state.booted, location.pathname]);

  return null;
}

export default function App() {
  const app = useApp();
  const state = app.state;

  useEffect(() => {
    app.boot();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    document.body.dataset.role = state.user ? state.user.role : 'admin';
  }, [state.user]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        app.closeModal();
        app.closeDrawer();
      }
    };
    const onHide = () => app.flushOnHide();
    const onVisible = () => {
      if (!document.hidden) app.refreshRemote();
    };
    addEventListener('keydown', onKey);
    addEventListener('pagehide', onHide);
    addEventListener('focus', onVisible);
    document.addEventListener('visibilitychange', onVisible);
    const iv = setInterval(() => app.refreshRemote(), 5000);
    return () => {
      removeEventListener('keydown', onKey);
      removeEventListener('pagehide', onHide);
      removeEventListener('focus', onVisible);
      document.removeEventListener('visibilitychange', onVisible);
      clearInterval(iv);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  let content = null;
  if (state.booted) {
    if (state.view === 'resetPassword') {
      content = <ResetPassword />;
    } else if (state.user && state.user.mustChangePassword) {
      content = <ForcePasswordChange />;
    } else if (state.view === 'contact') {
      content = <Contact />;
    } else if (!state.user && state.view === 'landing') {
      content = <Landing />;
    } else if ((!state.user && state.view !== 'fill') || state.view === 'login') {
      content = <Login />;
    } else if (state.view === 'fill') {
      content = app.curFill() ? <Fill /> : <Login />;
    } else if (state.view === 'suspended') {
      content = <Suspended />;
    } else {
      const sup = state.user.role === 'super';
      let view = state.view;
      if (view === 'builder' && !app.curForm()) view = sup ? 'audit' : 'forms';

      let child;
      if (view === 'builder') {
        child = <Builder />;
      } else {
        const views = sup
          ? {
              superhome: <SuperHome />,
              admins: <Admins />,
              audit: <Audit />,
              log: <Log />
            }
          : {
              home: <Home />,
              forms: <Forms />,
              responses: <Responses />,
              plan: <Plan />,
              settings: <Organization />
            };
        child = views[view] || views[sup ? 'superhome' : 'home'];
      }
      content = <Shell view={view}>{child}</Shell>;
    }
  }

  return (
    <>
      <RouterBridge app={app} />
      <div id="app">{content}</div>
      <Drawer />
      <ModalHost />
      <Toasts />
    </>
  );
}
