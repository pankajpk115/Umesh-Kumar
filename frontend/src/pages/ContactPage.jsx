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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/50 to-slate-900 text-white px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14 mt-14 lg:mt-20">
      {/* Heading */}
      <div className="pt-12 sm:pt-14 md:pt-16 pb-8 text-center">
        <h1 className="font-medium text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-lora">
          Let's get Connected!
        </h1>
        <p className="font-medium mt-2 text-lg sm:text-xl md:text-2xl xl:text-3xl font-lora text-white/80">
          Just one click away!
        </p>
      </div>

      {/* Form */}
      <div className="gap-8 lg:gap-14 pt-10 sm:pt-12 max-w-4xl mx-auto">
        <form className="space-y-5 sm:space-y-6" onSubmit={handleSubmit}>
          {/* Name + Email */}
          <div className="flex flex-col md:flex-row md:space-x-4 space-y-4 md:space-y-0">
            <input
              type="text"
              name="name"
              placeholder="Name"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={loading}
              className="bg-transparent w-full md:w-1/2 border border-white/50 border-dashed rounded-3xl px-5 sm:px-6 py-3 sm:py-4 text-white/80 text-base sm:text-lg"
            />
            <input
              type="email"
              name="email"
              placeholder="E-Mail"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={loading}
              className="bg-transparent w-full md:w-1/2 border border-white/50 border-dashed rounded-3xl px-5 sm:px-6 py-3 sm:py-4 text-white/80 text-base sm:text-lg"
            />
          </div>

          {/* Subject */}
          <input
            type="text"
            name="subject"
            placeholder="Subject"
            value={formData.subject}
            onChange={handleChange}
            required
            disabled={loading}
            className="w-full bg-transparent border border-white/50 border-dashed rounded-3xl px-5 sm:px-6 py-3 sm:py-4 text-white/80 text-base sm:text-lg"
          />

          {/* Message */}
          <textarea
            name="message"
            placeholder="Message"
            value={formData.message}
            onChange={handleChange}
            required
            disabled={loading}
            className="bg-transparent w-full h-40 sm:h-48 md:h-56 lg:h-60 border border-white/50 border-dashed rounded-3xl px-5 sm:px-6 py-3 sm:py-4 text-white/80 text-base sm:text-lg resize-none"
          />

          {/* Submit Button */}
          <div className="text-center lg:text-right">
            <button
              type="submit"
              disabled={loading}
              className="inline-block bg-black text-white px-6 sm:px-7 py-3 sm:py-3.5 rounded-full font-lora font-medium text-base sm:text-lg transition duration-200 hover:bg-white/20"
            >
              {loading ? "Sending..." : "Send Message"}
            </button>
          </div>

          {/* Success / Error Messages */}
          <div className="text-center lg:text-right mt-3 sm:mt-4">
            {success && (
              <div className="text-green-400 bg-green-400/10 px-4 py-2 rounded-lg border border-green-400/20 text-sm sm:text-base">
                Thank you! Your message has been sent successfully.
              </div>
            )}
            {error && (
              <div className="text-red-400 bg-red-400/10 px-4 py-2 rounded-lg border border-red-400/20 text-sm sm:text-base">
                {error}
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContactPage;
