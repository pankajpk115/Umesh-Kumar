import React, { useEffect, useRef, useState } from 'react';
import { LuMaximize, LuPause, LuPlay, LuVolume2, LuVolumeX } from 'react-icons/lu';
import { useLeave } from './useLeave';

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let quiet = false; // a visitor who mutes one film wants the next one muted too
const places = new Map(); // where each film was left, so it goes on from there

/** The film itself, with small controls */
const Film = ({ film, ready, onReady, onFail, onEnd }) => {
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
      if (el.ended) places.delete(film.video);
      else if (el.currentTime) places.set(film.video, el.currentTime);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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
        loop={!onEnd}
        onEnded={onEnd}
        playsInline
        preload="auto"
        aria-label={film.title}
        onClick={() => { toggle(); wake(); }}
        onPointerMove={(e) => e.pointerType === 'mouse' && !awake && wake()}
        onPlaying={onReady}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
        onLoadedMetadata={(e) => {
          setLength(e.currentTarget.duration);
          if (places.has(film.video)) e.currentTarget.currentTime = places.get(film.video);
        }}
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

/**
 * Plays a film in place, over its cover, which stays visible until the film has
 * started. Put it inside a positioned box with the film's shape.
 *
 * boxRatio: only for a film wider than its box; see `bar`
 * onEnd: called when the film is over; without it the film starts again
 * onLeave: called when the visitor scrolls on to something else; stop showing the player then
 */
const Player = ({ film, boxRatio, onLeave, onEnd }) => {
  const box = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const wide = boxRatio && film.filmRatio > boxRatio;
  // A film wider than the box has black bars above and below it. They are cut
  // off, and frosted glass over the film's edge spreads its colours there.
  // This is one bar's share of the height, plus a hair so no black line is left.
  const bar = wide ? (1 - boxRatio / film.filmRatio) / 2 + 0.002 : 0;

  useLeave(box, onLeave);

  return (
    <>
      <span className="film-player" ref={box} data-ready={ready} style={{ '--bar': `${bar * 100}%` }}>
        {!failed && <Film film={film} ready={ready} onEnd={onEnd} onReady={() => setReady(true)} onFail={() => { setReady(false); setFailed(true); }} />}
        {wide && <><i data-side="top" /><i data-side="bottom" /></>}
      </span>
      {!ready && !failed && <span className="film-wait" />}
      {failed && (
        <span className="film-failed" role="alert">
          This film could not be loaded.
          <button type="button" onClick={() => setFailed(false)}>Try again</button>
        </span>
      )}
    </>
  );
};

export default Player;
