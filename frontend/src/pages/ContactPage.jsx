import React, { useState } from "react";
import { apiService } from "../api/api"; // ✅ use centralized API

const ContactPage = () => {
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
      } else {
        setError(data.message || "Failed to send message");
      }
    } catch (err) {
      setError(err.message || "Unable to connect to server. Please try again later.");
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
          <div className="flex w-full space-x-4 flex-col md:flex-row md:space-y-0 space-y-4">
            <input type="text" name="name" placeholder="Name" value={formData.name} onChange={handleChange} required disabled={loading}
              className="bg-transparent w-full md:w-1/2 border border-white/50 border-dashed rounded-3xl px-6 py-3 text-white/80" />
            <input type="email" name="email" placeholder="E-Mail" value={formData.email} onChange={handleChange} required disabled={loading}
              className="bg-transparent w-full md:w-1/2 border border-white/50 border-dashed rounded-3xl px-6 py-3 text-white/80" />
          </div>

          <input type="text" name="subject" placeholder="Subject" value={formData.subject} onChange={handleChange} required disabled={loading}
            className="w-full bg-transparent border border-white/50 border-dashed rounded-3xl px-6 py-3 text-white/80" />

          <textarea name="message" placeholder="Message" value={formData.message} onChange={handleChange} required disabled={loading}
            className="bg-transparent w-full h-[200px] border border-white/50 border-dashed rounded-3xl px-6 py-3 text-white/80 resize-none" />

          <div className="lg:text-right">
            <button type="submit" disabled={loading}
              className="inline-block bg-black text-white px-7 py-3 rounded-full font-lora font-medium transition duration-200 hover:bg-white/20">
              {loading ? "Sending..." : "Send Message"}
            </button>
          </div>

          <div className="lg:text-right mt-2">
            {success && <div className="text-green-400 bg-green-400/10 px-4 py-2 rounded-lg border border-green-400/20">Thank you! Your message has been sent successfully.</div>}
            {error && <div className="text-red-400 bg-red-400/10 px-4 py-2 rounded-lg border border-red-400/20">{error}</div>}
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContactPage;
