import React, { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { apiService } from '../../api/api';
import { contact } from '../data';

const needs = ['Motion graphics', 'Video editing', '3D animation', 'Graphic design', 'Filming', 'UGC video'];
const empty = { name: '', email: '', message: '' };

const Enquiry = ({ as: Title = 'h2' }) => {
  const section = useRef(null);
  const [params] = useSearchParams();
  const [picked, setPicked] = useState(() => needs.filter((n) => n === params.get('need')));
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState({ state: 'idle' });
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: section, offset: ['start end', 'start 15%'] });
  const stretch = useTransform(scrollYProgress, [0, 1], ['50%', '120%']);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const toggle = (need) => setPicked(picked.includes(need) ? picked.filter((p) => p !== need) : [...picked, need]);

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ state: 'sending' });
    try {
      await apiService.email.send({ ...form, subject: picked.length ? picked.join(', ') : 'New project' });
      setForm(empty);
      setPicked([]);
      setStatus({ state: 'sent' });
    } catch (err) {
      setStatus({ state: 'failed', reason: err.response?.data?.message });
    }
  };

  return (
    <section className="enquiry" ref={section} id="contact">
      <motion.div style={{ fontStretch: still ? '120%' : stretch }} className="enquiry-title">
        <Title>Let’s make it move</Title>
      </motion.div>
      <form onSubmit={submit}>
        <fieldset>
          <legend>What do you need?</legend>
          <div className="needs">
            {needs.map((n) => (
              <button key={n} type="button" aria-pressed={picked.includes(n)} onClick={() => toggle(n)}>{n}</button>
            ))}
          </div>
        </fieldset>
        <label>Your name<input name="name" autoComplete="name" required value={form.name} onChange={set} /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required value={form.email} onChange={set} /></label>
        <label className="wide">
          About the project
          <textarea name="message" rows="4" required value={form.message} onChange={set} />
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
