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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/40 to-slate-900 text-white flex items-center justify-center px-4 mt-10">
      
      {/* Glassmorphism Form Container */}
      <div className="w-full max-w-xl p-6 sm:p-8 rounded-2xl shadow-2xl bg-white/10 backdrop-blur-xl border border-white/20">
        
        {/* Heading */}
        <div className="text-center mb-6">
          <h1 className="font-lora text-3xl sm:text-4xl font-bold bg-gradient-to-r from-purple-300 via-pink-300 to-indigo-300 bg-clip-text text-transparent">
            Let’s Get Connected!
          </h1>
          <p className="mt-2 text-base sm:text-lg text-white/70 font-medium">
            Just one click away
          </p>
        </div>

        {/* Form */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Name + Email */}
          <div className="flex flex-col md:flex-row md:space-x-3 space-y-3 md:space-y-0">
            <input
              type="text"
              name="name"
              placeholder="👤 Name"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={loading}
              className="bg-white/10 w-full md:w-1/2 border border-white/30 rounded-xl px-4 py-2 text-white/90 text-sm sm:text-base backdrop-blur-md placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
            />
            <input
              type="email"
              name="email"
              placeholder="✉️ E-Mail"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={loading}
              className="bg-white/10 w-full md:w-1/2 border border-white/30 rounded-xl px-4 py-2 text-white/90 text-sm sm:text-base backdrop-blur-md placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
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
            className="w-full bg-white/10 border border-white/30 rounded-xl px-4 py-2 text-white/90 text-sm sm:text-base backdrop-blur-md placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
          />

          {/* Message */}
          <textarea
            name="message"
            placeholder="💬 Write your message..."
            value={formData.message}
            onChange={handleChange}
            required
            disabled={loading}
            className="bg-white/10 w-full h-32 sm:h-40 border border-white/30 rounded-xl px-4 py-2 text-white/90 text-sm sm:text-base backdrop-blur-md placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400 resize-none transition"
          />

          {/* Submit Button */}
          <div className="text-center">
            <button
              type="submit"
              disabled={loading}
              className="inline-block bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 text-white px-6 py-2.5 rounded-full font-lora font-semibold text-base shadow-lg hover:scale-105 transform transition duration-300 disabled:opacity-60"
            >
              {loading ? "Sending..." : "Send Message ✨"}
            </button>

            {/* Success / Error Messages */}
            <div className="text-center mt-3">
              {success && (
                <div className="text-green-400 bg-green-400/10 rounded-lg border border-green-400/30 px-4 py-2 text-sm backdrop-blur-md">
                  ✅ Thank you! Your message has been sent successfully.
                </div>
              )}
              {error && (
                <div className="text-red-400 bg-red-400/10 rounded-lg border border-red-400/30 px-4 py-2 text-sm backdrop-blur-md">
                  ❌ {error}
                </div>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContactPage;
