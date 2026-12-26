import React, { useEffect, useRef, useState } from 'react';
import { LuMaximize, LuPause, LuPlay, LuVolume2, LuVolumeX } from 'react-icons/lu';
import { useOnScreen } from './useOnScreen';

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let quiet = false; // a visitor who mutes one film wants the next one muted too

/** Our own copy of the film: starts at once and has small controls */
const Film = ({ film, ready, onReady, onFail }) => {
  const video = useRef(null);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(quiet);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  const [awake, setAwake] = useState(true); // the buttons are showing
  const [touched, setTouched] = useState(0);

  // Browsers refuse sound until the visitor has clicked or tapped somewhere.
  // The film then starts muted, with the sound button showing.
  useEffect(() => {
    const el = video.current;
    let active = true;
    el.play().catch((error) => {
      if (!active || error.name !== 'NotAllowedError') return;
      el.muted = true;
      setMuted(true);
      el.play().catch(() => {});
    });
    return () => {
      active = false;
      el.pause();
    };
  }, []);

  useEffect(() => {
    setAwake(true);
    if (paused || !ready) return;
    const timer = setTimeout(() => setAwake(false), 2600);
    return () => clearTimeout(timer);
  }, [paused, ready, touched]);

  const wake = () => setTouched((n) => n + 1);
  const toggle = () => (video.current.paused ? video.current.play().catch(() => {}) : video.current.pause());
  const toggleSound = () => {
    quiet = !muted;
    video.current.muted = quiet;
    setMuted(quiet);
  };
  const full = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (video.current.parentElement.requestFullscreen) video.current.parentElement.requestFullscreen();
    else video.current.webkitEnterFullscreen?.(); // iPhone
  };

  return (
    <>
      <video
        ref={video}
        src={film.video}
        muted={muted}
        loop
        playsInline
        preload="auto"
        aria-label={film.title}
        onClick={() => { toggle(); wake(); }}
        onPointerMove={(e) => e.pointerType === 'mouse' && !awake && wake()}
        onPlaying={onReady}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
        onLoadedMetadata={(e) => setLength(e.currentTarget.duration)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onError={onFail}
      />
      <span className="film-bar" data-awake={awake || paused || (muted && !quiet)} onPointerDown={wake} onFocus={wake}>
        <button type="button" onClick={toggle} aria-label={paused ? 'Play' : 'Pause'}>{paused ? <LuPlay /> : <LuPause />}</button>
        <input
          type="range"
          min={0}
          max={length || 1}
          step="any"
          value={time}
          style={{ '--done': `${(time / (length || 1)) * 100}%` }}
          aria-label="Time"
          aria-valuetext={`${clock(time)} of ${clock(length)}`}
          onChange={(e) => { video.current.currentTime = e.target.value; setTime(Number(e.target.value)); wake(); }}
        />
        <span className="film-time">{clock(time)}</span>
        <button type="button" onClick={toggleSound} aria-label={muted ? 'Turn sound on' : 'Mute'}>{muted ? <LuVolumeX /> : <LuVolume2 />}</button>
        <button type="button" onClick={full} aria-label="Full screen"><LuMaximize /></button>
      </span>
    </>
  );
};

/** Google Drive's player, for films that are not on our own storage yet */
const DriveFilm = ({ film, ready, onReady }) => {
  const frame = useRef(null);

  useEffect(() => {
    let timer = setTimeout(onReady, 14000);
    const onMessage = (e) => {
      if (e.source !== frame.current?.contentWindow) return;
      clearTimeout(timer);
      timer = setTimeout(onReady, 2500);
    };
    window.addEventListener('message', onMessage);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('message', onMessage);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return <iframe className="compact" ref={frame} src={`${film.embed}?autoplay=1`} title={film.title} allow="autoplay; fullscreen" allowFullScreen tabIndex={ready ? 0 : -1} />;
};

/**
 * Plays a film in place, over its cover, which stays visible until the film has
 * started. Put it inside a positioned box with the film's shape.
 *
 * boxRatio: only for a film wider than its box; see `bar`
 * onLeave: called when the film scrolls out of view, so two never play at once
 */
const Player = ({ film, boxRatio, onLeave }) => {
  const box = useRef(null);
  const seen = useRef(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const onScreen = useOnScreen(box, 0.3);
  const own = Boolean(film.video) && !failed;
  const wide = boxRatio && film.filmRatio > boxRatio;
  // A film wider than the box has black bars above and below it. They are cut
  // off, and frosted glass over the film's edge spreads its colours there.
  // This is one bar's share of the height, plus a hair so no black line is left.
  const bar = wide ? (1 - boxRatio / film.filmRatio) / 2 + 0.002 : 0;

  useEffect(() => {
    if (onScreen) seen.current = true;
    else if (seen.current) onLeave?.();
  }, [onScreen]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <span className="film-player" ref={box} data-ready={ready} style={{ '--bar': `${bar * 100}%` }}>
        {own
          ? <Film film={film} ready={ready} onReady={() => setReady(true)} onFail={() => { setReady(false); setFailed(true); }} />
          : <DriveFilm film={film} ready={ready} onReady={() => setReady(true)} />}
        {wide && <><i data-side="top" /><i data-side="bottom" /></>}
      </span>
      {!ready && <span className="film-wait" />}
    </>
  );
};

export default Player;
