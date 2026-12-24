import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { apiService } from "../api/api";
import { useToast } from "../components/Toast";

const ContactPage = () => {
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const { addToast } = useToast();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError("");

    try {
      const data = await apiService.email.send(formData);

      if (data.success) {
        setSuccess(true);
        setFormData({ name: "", email: "", subject: "", message: "" });
        addToast("Message sent successfully! I'll get back to you soon. 🎉", "success");
      } else {
        setError(data.message || "Failed to send message");
        addToast(data.message || "Failed to send message", "error");
      }
    } catch (err) {
      const reason = err.response?.data?.message || err.message;
      setError(reason || "Unable to connect to server. Please try again later.");
      addToast(reason || "Unable to connect to server", "error");
    } finally {
      setLoading(false);
    }
  };

  const inputClasses = (fieldName) => `
    w-full bg-white/5 border-2 rounded-xl px-5 py-4 text-white font-inter
    placeholder-transparent peer transition-all duration-300
    focus:outline-none focus:bg-white/10
    ${focusedField === fieldName || formData[fieldName]
      ? 'border-purple-500/50'
      : 'border-white/10 hover:border-white/20'}
  `;

  const labelClasses = (fieldName) => `
    absolute left-5 transition-all duration-300 pointer-events-none font-inter
    ${focusedField === fieldName || formData[fieldName]
      ? '-top-2.5 text-xs text-purple-400 bg-slate-950 px-2'
      : 'top-4 text-white/50'}
  `;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950/40 to-slate-950 text-white flex items-center justify-center px-4 py-24">

      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.3, 0.2] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-1/4 -left-20 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ scale: [1.1, 1, 1.1], opacity: [0.15, 0.25, 0.15] }}
          transition={{ duration: 10, repeat: Infinity }}
          className="absolute bottom-1/4 -right-20 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 w-full max-w-xl"
      >
        {/* Form Container */}
        <div className="p-8 md:p-10 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl shadow-purple-500/10">

          {/* Heading */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-center mb-8"
          >
            <h1 className="font-space text-3xl sm:text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
              Let's Work Together
            </h1>
            <p className="mt-3 text-white/50 font-inter">
              Have a project in mind? Let's create something amazing.
            </p>
          </motion.div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name & Email Row */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* Name Field */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="relative"
              >
                <input
                  type="text"
                  name="name"
                  id="name"
                  value={formData.name}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('name')}
                  onBlur={() => setFocusedField(null)}
                  required
                  disabled={loading}
                  className={inputClasses('name')}
                  placeholder="Your name"
                />
                <label htmlFor="name" className={labelClasses('name')}>
                  Your Name
                </label>
              </motion.div>

              {/* Email Field */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="relative"
              >
                <input
                  type="email"
                  name="email"
                  id="email"
                  value={formData.email}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  required
                  disabled={loading}
                  className={inputClasses('email')}
                  placeholder="Your email"
                />
                <label htmlFor="email" className={labelClasses('email')}>
                  Email Address
                </label>
              </motion.div>
            </div>

            {/* Subject Field */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="relative"
            >
              <input
                type="text"
                name="subject"
                id="subject"
                value={formData.subject}
                onChange={handleChange}
                onFocus={() => setFocusedField('subject')}
                onBlur={() => setFocusedField(null)}
                required
                disabled={loading}
                className={inputClasses('subject')}
                placeholder="Subject"
              />
              <label htmlFor="subject" className={labelClasses('subject')}>
                Subject
              </label>
            </motion.div>

            {/* Message Field */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="relative"
            >
              <textarea
                name="message"
                id="message"
                rows={5}
                value={formData.message}
                onChange={handleChange}
                onFocus={() => setFocusedField('message')}
                onBlur={() => setFocusedField(null)}
                required
                disabled={loading}
                className={`${inputClasses('message')} resize-none`}
                placeholder="Your message"
              />
              <label htmlFor="message" className={labelClasses('message')}>
                Your Message
              </label>
            </motion.div>

            {/* Submit Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full py-4 px-8 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-inter font-semibold text-white overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/30 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {loading ? (
                    <>
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                      />
                      Sending...
                    </>
                  ) : (
                    <>
                      Send Message
                      <motion.span
                        animate={{ x: [0, 5, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        ✈️
                      </motion.span>
                    </>
                  )}
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-pink-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </button>
            </motion.div>

            {/* Success/Error Messages */}
            <AnimatePresence>
              {success && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="p-4 bg-green-500/10 border border-green-500/30 rounded-xl text-center"
                >
                  <span className="text-green-400 font-inter">
                    ✅ Message sent successfully! I'll get back to you soon.
                  </span>
                </motion.div>
              )}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-center"
                >
                  <span className="text-red-400 font-inter">❌ {error}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>

        {/* Additional contact info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-8 text-center"
        >
          <p className="text-white/40 text-sm font-inter">
            Or reach out directly at{' '}
            <a href="mailto:umeshuk037@gmail.com" className="text-purple-400 hover:text-purple-300 transition-colors">
              umesh
            </a>
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ContactPage;
