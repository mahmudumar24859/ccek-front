"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    setIsLoggedIn(!!token);
  }, [pathname]);

  // Close modal when clicking outside it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        setShowPrompt(false);
      }
    };

    if (showPrompt) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showPrompt]);

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    setIsLoggedIn(false);
    router.push("/login");
  };

  const handleApplyClick = () => {
    if (isLoggedIn) {
      router.push("/dashboard");
    } else {
      setShowPrompt(true);
    }
  };

  const handleAuthRedirect = (path: string) => {
    setShowPrompt(false);
    router.push(path);
  };

  const links = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <>
      {/* NAVBAR */}
      <nav className="fixed top-0 w-full bg-white/90 backdrop-blur-md shadow z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <Link href="/" className="flex items-center space-x-2">
                <Image
                  src="/logo.png"
                  alt="CCEK Logo"
                  width={40}
                  height={40}
                  className="rounded"
                />
                <span className="font-bold text-blue-700 text-lg">
                  CCEK Kano
                </span>
              </Link>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-8">
              {links.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className={`font-medium transition ${
                    pathname === href
                      ? "text-blue-700 border-b-2 border-blue-700 pb-1"
                      : "text-gray-700 hover:text-blue-600"
                  }`}
                >
                  {label}
                </Link>
              ))}

              {isLoggedIn ? (
                <Link href="/dashboard" className="text-blue-600 font-semibold">Dashboard</Link>
              ) : (
                <button
                  onClick={handleApplyClick}
                  className="bg-blue-700 text-white px-4 py-2 rounded-full font-semibold hover:bg-blue-800 transition"
                >
                  Apply Now
                </button>
              )}


              {isLoggedIn && (
                <button
                  onClick={handleLogout}
                  className="bg-yellow-400 text-blue-900 px-4 py-2 rounded-full font-semibold hover:bg-yellow-500 transition"
                >
                  Logout
                </button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden text-gray-700"
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden bg-white shadow-lg border-t">
            <div className="flex flex-col space-y-2 p-4">
              {links.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className={`block py-2 px-3 rounded-md ${
                    pathname === href
                      ? "bg-blue-100 text-blue-700 font-semibold"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {label}
                </Link>
              ))}

              <button
                onClick={() => {
                  handleApplyClick();
                  setMenuOpen(false);
                }}
                className="text-center bg-blue-700 text-white py-2 px-3 rounded-full font-semibold hover:bg-blue-800 transition"
              >
                Apply Now
              </button>

              {isLoggedIn ? (
                <button
                  onClick={() => {
                    handleLogout();
                    setMenuOpen(false);
                  }}
                  className="text-center bg-yellow-400 text-blue-900 py-2 px-3 rounded-full font-semibold hover:bg-yellow-500 transition"
                >
                  Logout
                </button>
              ) : null}
            </div>
          </div>
        )}
      </nav>

      {/* Apply Prompt Modal */}
      <AnimatePresence>
        {showPrompt && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[999]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              ref={modalRef}
              className="bg-white rounded-2xl shadow-xl p-8 w-[90%] max-w-md text-center relative"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <button
                onClick={() => setShowPrompt(false)}
                className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
              >
                <X size={20} />
              </button>

              <Image
                src="/logo.png"
                alt="CCEK Logo"
                width={50}
                height={50}
                className="mx-auto mb-3"
              />
              <h2 className="text-xl font-semibold text-blue-800 mb-2">
                Create an Account or Login
              </h2>
              <p className="text-gray-600 mb-6 text-sm">
                To start your application, please sign in or create an account.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => handleAuthRedirect("/login")}
                  className="flex-1 bg-blue-700 text-white py-2 rounded-lg font-medium hover:bg-blue-800 transition"
                >
                  Login
                </button>
                <button
                  onClick={() => handleAuthRedirect("/register")}
                  className="flex-1 bg-yellow-400 text-blue-900 py-2 rounded-lg font-medium hover:bg-yellow-500 transition"
                >
                  Create Account
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
