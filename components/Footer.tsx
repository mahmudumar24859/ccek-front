export default function Footer() {
  return (
    <footer className="bg-blue-700 text-white text-center py-6 text-sm">
      <div className="max-w-7xl mx-auto px-6 py-12 grid gap-10 md:grid-cols-3">
        {/* College Info */}
        <div>
          <h3 className="text-xl font-semibold mb-3">
            Community College of Education, Kano
          </h3>
          <p className="text-sm text-blue-100 leading-relaxed">
            Inclusive, affordable, and empowering education for all.
          </p>
        </div>

        {/* Contact Info */}
        <div>
          <h4 className="text-lg font-semibold mb-3">Contact</h4>
          <p className="text-sm text-blue-100 leading-relaxed">
            No. 2 Sharada, Hauren Wanki, Adjacent to Azman Filling Station, Along BUK Road, Kano.
          </p>
          <p className="text-sm text-blue-100 mt-2">
            <span className="font-medium">Email:</span> ccek@yahoo.com | ccek@gmail.com
          </p>
          <p className="text-sm text-blue-100">
            <span className="font-medium">Tel:</span> 08034525741, 08039048780
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-lg font-semibold mb-3">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li>
              <a
                href="/about"
                className="hover:text-yellow-300 transition-colors duration-200"
              >
                About
              </a>
            </li>
            <li>
              <a
                href="/programs"
                className="hover:text-yellow-300 transition-colors duration-200"
              >
                Programs
              </a>
            </li>
            <li>
              <a
                href="/contact"
                className="hover:text-yellow-300 transition-colors duration-200"
              >
                Contact
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="bg-blue-900 text-center py-4 border-t border-blue-700 text-sm flex flex-col md:flex-row items-center justify-center gap-2 md:gap-6">
        <p>
          © {new Date().getFullYear()}{" "}
          <strong>Community College of Education, Kano (CCEK)</strong>. All Rights Reserved.
        </p>

        {/* Developer credit */}
        <p className="text-blue-200">
          <span className="hidden md:inline-block">|</span>{" "}
          Developed & Maintained by{" "}
          <a
            href="https://bytemastery.com.ng"
            target="_blank"
            rel="noopener noreferrer"
            className="text-yellow-300 font-medium hover:text-yellow-400 transition-colors duration-200"
          >
            ByteMastery Technologies
          </a>
        </p>
      </div>
    </footer>
  );
}
