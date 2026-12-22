import React, { useEffect, useRef } from 'react';
import { mountHotkeysDemo } from './hotkeys-demo';
import './hotkeys-demo.css';

function Shortcut({ action, letter, children }) {
  return (
    <button type="button" data-action={action} aria-keyshortcuts={`Alt+Shift+${letter}`}>
      <span>{children}</span>
      <span className="hk-chord"><kbd data-modifier>Alt</kbd><kbd>Shift</kbd><kbd>{letter}</kbd></span>
    </button>
  );
}

export default function HotkeysDemo() {
  const root = useRef(null);
  useEffect(() => mountHotkeysDemo(root.current), []);
  return (
    <div className="hk-demo" ref={root} tabIndex={0} role="group" aria-label="Slide layout demo. Use the buttons or press Alt Shift T and Alt Shift H. On Mac use Option for Alt.">
      <div className="hk-slide" aria-hidden="true">
        {['rings', 'quarters', 'bloom'].map(name => (
          <span key={name} className="hk-object">
            <img src={`${import.meta.env.BASE_URL}omburo/assets/cases/hotkeys/${name}.svg`} width="240" height="240" alt="" />
          </span>
        ))}
        <i className="hk-guide" />
      </div>
      <div className="hk-tools">
        <Shortcut action="top" letter="T">Align top</Shortcut>
        <Shortcut action="space" letter="H">Distribute horizontally</Shortcut>
        <button type="button" data-action="reset">Reset</button>
      </div>
      <span className="hk-status" role="status" aria-live="polite" />
    </div>
  );
}
