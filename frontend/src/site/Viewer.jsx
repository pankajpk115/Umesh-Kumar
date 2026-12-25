import React, { Suspense, createContext, lazy, useCallback, useContext, useEffect, useRef, useState } from 'react';
import EnquireLink from './EnquireLink';

// The editors load only when someone opens a work
const ImageDesk = lazy(() => import('./editor/ImageDesk'));
const VideoDesk = lazy(() => import('./editor/VideoDesk'));
const SceneDesk = lazy(() => import('./editor/SceneDesk'));

const ViewerContext = createContext(() => {});

/** open(item, list): opens one work in its editor; Previous and Next step through the list */
export const useViewer = () => useContext(ViewerContext);

const tabsFor = (item) => {
  if (item.type !== '3d') return item.embed ? ['video'] : ['photo'];
  return item.embed ? ['video', 'scene'] : ['scene', 'photo'];
};
const tabNames = { video: 'Film', photo: 'Picture', scene: '3D scene' };
const desks = { video: VideoDesk, photo: ImageDesk, scene: SceneDesk };
const tones = { video: '#7ad0c8', photo: '#f3a4dd', scene: '#ff9a6b' };

export const ViewerProvider = ({ children }) => {
  const dialog = useRef(null);
  const [view, setView] = useState(null);

  const open = useCallback((item, list = [item]) => {
    setView({ list, index: Math.max(0, list.indexOf(item)), tab: 0 });
  }, []);

  useEffect(() => {
    if (view && !dialog.current.open) dialog.current.showModal();
  }, [view]);

  const close = () => dialog.current.close();
  const step = (by) => setView((v) => ({ ...v, tab: 0, index: (v.index + by + v.list.length) % v.list.length }));

  const item = view?.list[view.index];
  const tabs = item ? tabsFor(item) : [];
  const kind = tabs[view?.tab];
  const Desk = desks[kind];

  return (
    <ViewerContext.Provider value={open}>
      {children}
      <dialog ref={dialog} className="viewer" aria-label={item?.title} onClose={() => setView(null)}>
        {item && (
          <div className="viewer-body" style={{ '--tone': tones[kind] }}>
            <div className="viewer-bar">
              <p><strong>{item.title}</strong><span>{item.kind}</span></p>
              <div className="viewer-mid">
              {tabs.length > 1 && (
                <div className="join" role="group" aria-label="Open as">
                  {tabs.map((t, i) => (
                    <button key={t} type="button" className="mini" aria-pressed={i === view.tab} onClick={() => setView({ ...view, tab: i })}>{tabNames[t]}</button>
                  ))}
                </div>
              )}
              <EnquireLink item={item} className="mini" onClick={close} />
              </div>
              <div className="viewer-nav">
                {view.list.length > 1 && (
                  <>
                    <button type="button" className="mini" onClick={() => step(-1)}>Previous</button>
                    <button type="button" className="mini" onClick={() => step(1)}>Next</button>
                  </>
                )}
                <button type="button" className="mini strong" onClick={close}>Close</button>
              </div>
            </div>
            <Suspense fallback={<div className="desk-note"><p>Opening the editor</p></div>}>
              <Desk key={item.src + kind} item={item} />
            </Suspense>
          </div>
        )}
      </dialog>
    </ViewerContext.Provider>
  );
};
