// Toasts and promise-based confirm dialogs: const { toast, confirm } = useUI();
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import Icon from './Icon';
import Modal from './Modal';
import { t } from '../i18n';

const UIContext = createContext(null);

export function UIProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);

  const toast = useCallback((msg, type = 'ok') => {
    const id = Math.random();
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }, []);

  /** confirm({ title, message, okLabel, danger }) → Promise<boolean> */
  const confirm = useCallback((opts) => new Promise((resolve) => setDialog({ ...opts, resolve })), []);

  const close = (ok) => {
    dialog.resolve(ok);
    setDialog(null);
  };

  const value = useMemo(() => ({ toast, confirm }), [toast, confirm]);

  return (
    <UIContext.Provider value={value}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            <Icon name={t.type === 'ok' ? 'check' : 'alert'} size={16} />
            <span>{t.msg}</span>
          </div>
        ))}
      </div>
      {dialog && (
        <Modal
          title={dialog.title}
          size="sm"
          onClose={() => close(false)}
          footer={(
            <>
              <span className="spacer" />
              <button type="button" className="btn" onClick={() => close(false)}>{t('キャンセル')}</button>
              <button type="button" className={`btn ${dialog.danger ? 'danger' : 'primary'}`} onClick={() => close(true)}>
                {dialog.okLabel || 'OK'}
              </button>
            </>
          )}
        >
          <p className="confirm-text">{dialog.message}</p>
        </Modal>
      )}
    </UIContext.Provider>
  );
}

export const useUI = () => useContext(UIContext);
