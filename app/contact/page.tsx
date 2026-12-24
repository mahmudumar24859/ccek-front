"use client";
import { useState } from "react";
import { motion } from "framer-motion";

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="bg-gray-50 text-gray-800">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-700 to-blue-500 text-white text-center py-24 px-6">
        <motion.h1
          className="text-4xl md:text-5xl font-bold mb-4"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          Contact Community College of Education, Kano
        </motion.h1>
        <motion.p
          className="max-w-3xl mx-auto text-lg opacity-90"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
        >
          A newly NCCE-approved institution dedicated to inclusive education, empowerment, and lifelong learning.
        </motion.p>
      </section>
      <br />
      <h1 className="text-3xl font-bold text-blue-800 mb-8 text-center">Contact Us</h1>
      {!sent ? (
        <form onSubmit={handleSubmit} className="space-y-4 max-w-md mx-auto">
          <input required placeholder="Full Name" className="w-full border rounded-lg p-3" />
          <input required type="email" placeholder="Email" className="w-full border rounded-lg p-3" />
          <textarea required placeholder="Message" className="w-full border rounded-lg p-3 h-32" />
          <button className="w-full bg-blue-700 text-white py-3 rounded-lg hover:bg-blue-800">
            Send Message
          </button>
        </form>
      ) : (
        <p className="text-center text-green-600 font-medium">Thank you! Your message has been sent.</p>
      )}
      <br /><br />
    </div>
  );
}
