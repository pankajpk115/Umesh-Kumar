import React, { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useSearchParams } from 'react-router';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { apiService } from '../../api/api';
import ResponsiveImage from '../../components/ResponsiveImage';
import { allWork, contact, slug } from '../data';
import { moveTitle } from '../titleMoves';

const needs = ['Motion graphics', 'Video editing', '3D animation', 'Graphic design', 'Filming', 'AI video', 'UGC video'];
const needFor = { motion: 'Motion graphics', '3d': '3D animation', design: 'Graphic design', camera: 'Filming', ai: 'AI video', ugc: 'UGC video' };
const title = ['Let’s', 'make', 'it', 'move'];
const empty = { name: '', email: '', message: '' };

const Enquiry = ({ as: Title = 'h2' }) => {
  const section = useRef(null);
  const heading = useRef(null);
  const [params] = useSearchParams();
  // The piece a visitor chose with "I want something like this"
  const [liked, setLiked] = useState(() => allWork.find((w) => slug(w) === params.get('like')) || null);
  const [picked, setPicked] = useState(() => (liked ? [liked.kind === 'Reel' ? 'Video editing' : needFor[liked.type]] : []));
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState({ state: 'idle' });
  // Whole words until a move needs the letters, so search engines read the title as text
  const [split, setSplit] = useState(false);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: section, offset: ['start end', 'start 15%'] });
  const stretch = useTransform(scrollYProgress, [0, 1], ['50%', '120%']);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const toggle = (need) => {
    const on = !picked.includes(need);
    setPicked(on ? [...picked, need] : picked.filter((p) => p !== need));
    if (on && !still) {
      flushSync(() => setSplit(true));
      moveTitle(heading.current, need);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ state: 'sending' });
    try {
      await apiService.email.send({
        ...form,
        subject: picked.length ? picked.join(', ') : 'New project',
        message: liked ? `${form.message}\n\nWants something like: ${liked.title} (${liked.kind})` : form.message,
      });
      setForm(empty);
      setPicked([]);
      setLiked(null);
      setStatus({ state: 'sent' });
    } catch (err) {
      setStatus({ state: 'failed', reason: err.response?.data?.message });
    }
  };

  return (
    <section className="enquiry" ref={section} id="contact">
      <motion.div style={{ fontStretch: still ? '120%' : stretch }} className="enquiry-title" ref={heading}>
        <Title aria-label={split ? title.join(' ') : undefined}>
          {title.map((word) => <React.Fragment key={word}><span className="title-word" aria-hidden={split || undefined}>{split ? [...word].map((l, i) => <span key={i}>{l}</span>) : word}</span> </React.Fragment>)}
        </Title>
      </motion.div>
      <form onSubmit={submit}>
        {liked && (
          <div className="wide liked">
            <ResponsiveImage src={liked.src} alt="" boxRatio={1.4} boxWidths={[[null, 24]]} loading="eager" />
            <p>You want something like<strong>{liked.title}</strong>{liked.kind}</p>
            <button type="button" onClick={() => setLiked(null)}>Remove</button>
          </div>
        )}
        <fieldset>
          <legend>What do you need?</legend>
          <div className="needs">
            {needs.map((n) => (
              <button key={n} type="button" aria-pressed={picked.includes(n)} onClick={() => toggle(n)}>{n}</button>
            ))}
          </div>
        </fieldset>
        <label>Your name<input name="name" autoComplete="name" maxLength={100} required value={form.name} onChange={set} /></label>
        <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required value={form.email} onChange={set} /></label>
        <label className="wide">
          About the project
          <textarea name="message" rows="4" maxLength={5000} required value={form.message} onChange={set} />
        </label>
        <div className="wide row">
          <button className="btn" disabled={status.state === 'sending'}>{status.state === 'sending' ? 'Sending' : 'Send message'}</button>
          <p>Or write to <a href={`mailto:${contact.email}`}>{contact.email}</a></p>
        </div>
        <p className="wide status" role="status">
          {status.state === 'sent' && 'Your message was sent. I will reply by email.'}
          {status.state === 'failed' && `Your message was not sent${status.reason ? ` (${status.reason})` : ''}. Your text is still here, so you can try again or email me.`}
        </p>
      </form>
    </section>
  );
};

export default Enquiry;
