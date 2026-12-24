"use client";
import { motion } from "framer-motion";
import Link from "next/link";

export default function Home() {
  return (
    <main className="bg-gray-50 text-gray-800">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-700 to-blue-500 text-white text-center py-24 px-4">
        <motion.h1
          className="text-4xl md:text-6xl font-bold mb-4"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          Community College of Education, Kano (CCEK)
        </motion.h1>
        <motion.p
          className="max-w-2xl mx-auto text-lg opacity-90"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          Facilitating inclusive access to education — empowering teachers,
          inspiring communities.
        </motion.p>

        <div className="mt-8 flex justify-center gap-4">
          <Link
            href="/about"
            className="border border-white px-6 py-3 rounded-lg hover:bg-white/10"
          >
            Learn More
          </Link>
        </div>
      </section>

      {/* Introduction Letter */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-blue-800 mb-8">
            Introduction Letter
          </h2>
          <p className="text-gray-700 leading-relaxed text-justify">
            I am pleased to write and introduce our newly established college of
            education: <strong>Community College of Education, Kano (CCEK)</strong>. As
            the Provost of this College, I firmly believe in the importance of
            your Ministry’s, Agency’s, and organization’s role as members of the
            education family and their shared commitment to facilitating
            education and equal opportunity for all.
          </p>
          <p className="text-gray-700 leading-relaxed text-justify mt-4">
            Community College of Education, Kano, has a focused mission to reach
            out to our education family and partners in order to run an
            institution that offers inclusive learning opportunities for all —
            particularly the disadvantaged and underprivileged members of our
            society.
          </p>
          <p className="mt-6 text-gray-600 italic">
            — Dr. Muhammad Adam, Provost
          </p>
        </div>
      </section>

      {/* Who We Are */}
      <section className="py-20 px-6 bg-blue-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-blue-800 mb-6 text-center">
            Who We Are
          </h2>
          <p className="text-gray-700 leading-relaxed text-justify">
            Community College of Education, Kano, is a newly NCCE-approved
            college established with the mission of facilitating access to
            education for all, and the vision of becoming a model college that
            caters for the educational needs of all categories of students.
          </p>
          <p className="text-gray-700 leading-relaxed text-justify mt-4">
            Our core values include educational inclusiveness, particularly
            towards underprivileged persons, orphans, women, and individuals
            with special needs.
          </p>
        </div>
      </section>

      {/* What We Offer */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-blue-800 mb-8 text-center">
            What We Offer
          </h2>
          <p className="text-gray-700 leading-relaxed text-justify">
            Community College of Education, Kano (CCEK), offers Part-Time
            Nigeria Certificate in Education (NCE) Programs in the following
            areas:
          </p>
          <ul className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 mt-4 text-gray-700 list-disc list-inside">
            <li>Social Studies</li>
            <li>Islamic Studies</li>
            <li>English</li>
            <li>Economics</li>
            <li>Political Science</li>
            <li>Hausa</li>
            <li>Arabic</li>
            <li>Integrated Science</li>
            <li>Biology</li>
            <li>Mathematics</li>
            <li>Computer Science</li>
            <li>Chemistry</li>
            <li>Primary Education</li>
            <li>Early Childhood Care & Education (ECCE)</li>
          </ul>
          <p className="text-gray-700 leading-relaxed text-justify mt-6">
            We provide a friendly and conducive learning environment with
            qualified teaching and non-teaching staff, equipped laboratories,
            libraries, and modern instructional facilities.
          </p>
        </div>
      </section>

      {/* What We Charge */}
      <section className="py-20 px-6 bg-blue-50">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-blue-800 mb-6">
            What We Charge
          </h2>
          <p className="text-gray-700 leading-relaxed text-justify">
            In line with our mission to make education accessible to all, our
            fees are designed to be affordable and flexible. We offer
            installment payment options for students.
          </p>
        </div>
      </section>

      {/* Why We Are Unique */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-blue-800 mb-6 text-center">
            Why We Are Unique
          </h2>
          <p className="text-gray-700 leading-relaxed text-justify">
            Our uniqueness lies in our unwavering commitment to providing access
            to education through affordable tuition, flexible programs, and
            opportunities for diverse learners to obtain the Nigeria Certificate
            in Education at their convenience.
          </p>
        </div>
      </section>

      {/* Partnership */}
      <section className="py-20 px-6 bg-blue-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-blue-800 mb-6 text-center">
            Why Partnership
          </h2>
          <p className="text-gray-700 leading-relaxed text-justify">
            We seek partnerships with ministries, agencies, and organizations
            that share our vision of making education accessible to all,
            particularly women and disadvantaged individuals. Through such
            collaboration, we can open new doors of opportunity for students via
            sponsorships and support programs.
          </p>
          <p className="text-gray-700 leading-relaxed text-justify mt-4">
            Your partnership will also strengthen our collective mission in
            advocating for educational policies and social development across
            Nigeria.
          </p>
        </div>
      </section>

      {/* Contact Info */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-blue-800 mb-6">
            Where We Are
          </h2>
          <p className="text-gray-700 leading-relaxed">
            <strong>Address:</strong> No. 2 Sharada, Hauren Wanki, Adjacent to
            Azman Filling Station, along BUK Road, Kano.
          </p>
          <p className="text-gray-700 mt-3">
            <strong>Email:</strong> ccek@yahoo.com | ccek@gmail.com
          </p>
          <p className="text-gray-700 mt-1">
            <strong>Tel:</strong> 08034525741 | 08039048780
          </p>
        </div>
      </section>
    </main>
  );
}
