import React, { useState } from "react";
import { apiService } from "../api/api"; // ✅ centralized API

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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/40 to-slate-900 text-white px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14 mt-14 lg:mt-20 flex items-center justify-center">
      
      {/* Glassmorphism Form Container */}
      <div className="w-full h-[95vh] max-w-4xl p-8 sm:p-10 md:p-12 rounded-3xl shadow-2xl bg-white/10 backdrop-blur-xl border border-white/20">
        
        {/* Heading */}
        <div className="text-center mb-10">
          <h1 className="font-lora text-4xl sm:text-5xl md:text-6xl font-bold bg-gradient-to-r from-purple-300 via-pink-300 to-indigo-300 bg-clip-text text-transparent drop-shadow-md">
            Let’s Get Connected!
          </h1>
          <p className="mt-3 text-lg sm:text-xl text-white/70 font-medium tracking-wide">
            Just one click away
          </p>
        </div>

        {/* Form */}
        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* Name + Email */}
          <div className="flex flex-col md:flex-row md:space-x-4 space-y-4 md:space-y-0">
            <input
              type="text"
              name="name"
              placeholder="👤 Name"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={loading}
              className="bg-white/10 w-full md:w-1/2 border border-white/30 rounded-2xl px-5 py-3 text-white/90 text-base sm:text-lg backdrop-blur-md placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
            />
            <input
              type="email"
              name="email"
              placeholder="✉️ E-Mail"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={loading}
              className="bg-white/10 w-full md:w-1/2 border border-white/30 rounded-2xl px-5 py-3 text-white/90 text-base sm:text-lg backdrop-blur-md placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
            />
          </div>

          {/* Subject */}
          <input
            type="text"
            name="subject"
            placeholder="📝 Subject"
            value={formData.subject}
            onChange={handleChange}
            required
            disabled={loading}
            className="w-full bg-white/10 border border-white/30 rounded-2xl px-5 py-3 text-white/90 text-base sm:text-lg backdrop-blur-md placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
          />

          {/* Message */}
          <textarea
            name="message"
            placeholder="💬 Write your message..."
            value={formData.message}
            onChange={handleChange}
            required
            disabled={loading}
            className="bg-white/10 w-full h-44 sm:h-52 border border-white/30 rounded-2xl px-5 py-3 text-white/90 text-base sm:text-lg backdrop-blur-md placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400 resize-none transition"
          />

          {/* Submit Button */}
          <div className="text-center lg:text-right">
            <button
              type="submit"
              disabled={loading}
              className="inline-block bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 text-white px-8 py-3 rounded-full font-lora font-semibold text-lg shadow-lg hover:scale-105 transform transition duration-300 disabled:opacity-60"
            >
              {loading ? "Sending..." : "Send Message ✨"}
            </button>
          </div>

          {/* Success / Error Messages */}
          <div className="text-center lg:text-right mt-4">
            {success && (
              <div className="text-green-400 bg-green-400/10 px-5 py-3 rounded-lg border border-green-400/30 text-sm sm:text-base backdrop-blur-md">
                ✅ Thank you! Your message has been sent successfully.
              </div>
            )}
            {error && (
              <div className="text-red-400 bg-red-400/10 px-5 py-3 rounded-lg border border-red-400/30 text-sm sm:text-base backdrop-blur-md">
                ❌ {error}
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContactPage;
