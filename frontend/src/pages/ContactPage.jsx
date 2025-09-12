import React, { useState } from 'react';
// import { GoogleMap, LoadScript, Marker } from '@react-google-maps/api';

const ContactPage = () => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError(false);

    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      setError(true);
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/sendEmail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        setFormData({ name: '', email: '', subject: '', message: '' });
      } else {
        console.error('Server error:', data.message);
        setError(true);
      }
    } catch (err) {
      console.error('Form submission error:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/50 to-slate-900 text-white px-8 lg:px-10 xl:px-14 mt-14 lg:mt-20">

      <div className="pt-16 pb-12 text-center">
        <h1 className="font-medium text-5xl lg:text-6xl xl:text-7xl font-lora">Let's get Connected!</h1>
        <p className="font-medium text-xl lg:text-2xl xl:text-3xl font-lora text-white/80">Just one click away!</p>
      </div>

      <div className="gap-10 lg:gap-14 pt-14 max-w-4xl mx-auto">
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="flex w-full space-x-4 flex-col md:flex-row">
            <input
              type="text"
              name="name"
              placeholder="Name"
              value={formData.name}
              onChange={handleChange}
              required
              className="bg-transparent w-full md:w-1/2 border border-white/50 border-dashed rounded-3xl px-6 py-3 text-white/80 placeholder:text-white/50 focus:outline-none focus:border-white"
            />
            <input
              type="email"
              name="email"
              placeholder="E-Mail"
              value={formData.email}
              onChange={handleChange}
              required
              className="bg-transparent w-full md:w-1/2 border border-white/50 border-dashed rounded-3xl px-6 py-3 text-white/80 placeholder:text-white/50 focus:outline-none focus:border-white"
            />
          </div>
          <input
            type="text"
            name="subject"
            placeholder="Subject"
            value={formData.subject}
            onChange={handleChange}
            required
            className="w-full bg-transparent border border-white/50 border-dashed rounded-3xl px-6 py-3 text-white/80 placeholder:text-white/50 focus:outline-none focus:border-white"
          />
          <textarea
            name="message"
            placeholder="Message"
            value={formData.message}
            onChange={handleChange}
            required
            className="bg-transparent w-full h-[200px] border border-white/50 border-dashed rounded-3xl px-6 py-3 text-white/80 placeholder:text-white/50 focus:outline-none focus:border-white resize-none"
          ></textarea>

          <div className="lg:text-right">
            <button
              type="submit"
              disabled={loading}
              className="inline-block bg-black text-white px-7 py-3 rounded-full font-lora font-medium transition duration-200 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Sending...' : 'Send Message'}
            </button>
          </div>

          <div className="lg:text-right mt-2">
            {success && <span className="text-green-500">Thank you! Your message has been sent.</span>}
            {error && <span className="text-red-500">Something went wrong, please try again!</span>}
          </div>
        </form>
      </div>

    </div>
  );
};

export default ContactPage;
