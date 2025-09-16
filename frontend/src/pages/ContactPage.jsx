import React, { useState } from 'react';

// API configuration - same as other pages
const API_BASE_URL = import.meta.env.NODE_ENV 
  ? "https://umesh-kumar-backend.onrender.com"  
  : 'http://localhost:5000';  // Local development

const ContactPage = () => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError('');

    // Client-side validation
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      setError('All fields are required');
      setLoading(false);
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      setLoading(false);
      return;
    }

    try {
      console.log('Sending request to:', `${API_BASE_URL}/api/email/send`);
      
      const response = await fetch(`${API_BASE_URL}/api/email/send`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(formData),
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

      let data;
      const contentType = response.headers.get('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        try {
          data = await response.json();
        } catch (jsonError) {
          console.error('JSON parsing error:', jsonError);
          throw new Error('Invalid response format from server');
        }
      } else {
        // Handle non-JSON responses
        const textResponse = await response.text();
        console.log('Non-JSON response:', textResponse);
        throw new Error('Server returned non-JSON response');
      }

      console.log('Response data:', data);

      if (response.ok && data.success) {
        setSuccess(true);
        setFormData({ name: '', email: '', subject: '', message: '' });
        setError('');
      } else {
        const errorMessage = data.message || `Server error: ${response.status} ${response.statusText}`;
        console.error('Server error:', errorMessage);
        setError(errorMessage);
      }
    } catch (err) {
      console.error('Form submission error:', err);
      
      // Handle different types of errors
      if (err.name === 'TypeError' && err.message.includes('fetch')) {
        setError('Unable to connect to server. Please check your internet connection.');
      } else if (err.message.includes('JSON')) {
        setError('Server response error. Please try again later.');
      } else {
        setError(err.message || 'Something went wrong. Please try again.');
      }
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
            <input
              type="text"
              name="name"
              placeholder="Name"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={loading}
              className="bg-transparent w-full md:w-1/2 border border-white/50 border-dashed rounded-3xl px-6 py-3 text-white/80 placeholder:text-white/50 focus:outline-none focus:border-white disabled:opacity-50"
            />
            <input
              type="email"
              name="email"
              placeholder="E-Mail"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={loading}
              className="bg-transparent w-full md:w-1/2 border border-white/50 border-dashed rounded-3xl px-6 py-3 text-white/80 placeholder:text-white/50 focus:outline-none focus:border-white disabled:opacity-50"
            />
          </div>
          <input
            type="text"
            name="subject"
            placeholder="Subject"
            value={formData.subject}
            onChange={handleChange}
            required
            disabled={loading}
            className="w-full bg-transparent border border-white/50 border-dashed rounded-3xl px-6 py-3 text-white/80 placeholder:text-white/50 focus:outline-none focus:border-white disabled:opacity-50"
          />
          <textarea
            name="message"
            placeholder="Message"
            value={formData.message}
            onChange={handleChange}
            required
            disabled={loading}
            className="bg-transparent w-full h-[200px] border border-white/50 border-dashed rounded-3xl px-6 py-3 text-white/80 placeholder:text-white/50 focus:outline-none focus:border-white resize-none disabled:opacity-50"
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

          {/* Status Messages */}
          <div className="lg:text-right mt-2">
            {success && (
              <div className="text-green-400 bg-green-400/10 px-4 py-2 rounded-lg border border-green-400/20">
                Thank you! Your message has been sent successfully. I'll get back to you soon!
              </div>
            )}
            {error && (
              <div className="text-red-400 bg-red-400/10 px-4 py-2 rounded-lg border border-red-400/20">
                {error}
              </div>
            )}
          </div>

          {/* Debug Info (only in development) */}
          {/* {import.meta.env.DEV && (
            <div className="text-xs text-white/40 mt-4 p-2 bg-white/5 rounded">
              <p>Debug: API URL = {API_BASE_URL}</p>
              <p>Environment: {import.meta.env.PROD ? 'Production' : 'Development'}</p>
            </div>
          )} */}
        </form>
      </div>

    </div>
  );
};

export default ContactPage;