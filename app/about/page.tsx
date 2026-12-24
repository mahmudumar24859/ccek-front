"use client";
import { motion } from "framer-motion";
import { GraduationCap, HeartHandshake} from "lucide-react";
import Image from "next/image";

export default function About() {
  return (
    <main className="bg-gray-50 text-gray-800">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-700 to-blue-500 text-white text-center py-24 px-6">
        <motion.h1
          className="text-4xl md:text-5xl font-bold mb-4"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          About Community College of Education, Kano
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

      {/* Provost Section */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-3xl font-bold text-blue-800 mb-4">Welcome Message from the Provost</h2>
            <p className="text-gray-700 leading-relaxed text-justify">
              It is my pleasure to welcome you to the <b>Community College of Education, Kano (CCEK)</b> — 
              a newly established institution with a clear mission: to make quality education accessible to everyone, 
              regardless of background or circumstance. Our goal is to nurture a generation of competent, compassionate 
              educators who will drive positive change in our communities.
            </p>
            <p className="text-gray-700 leading-relaxed text-justify mt-4">
              At CCEK, inclusiveness and opportunity are not just values — they are our foundation. We provide 
              flexible learning paths, affordable fees, and special support for disadvantaged groups, women, and 
              people with special needs.
            </p>
            <p className="mt-6 text-gray-600 italic">— Dr. Muhammad Adam, Provost</p>
          </div>
          <div className="flex justify-center">
            <Image
              src="/provost.jpg"
              alt="Provost"
              width={400}
              height={400}
              className="rounded-2xl shadow-lg object-cover"
            />
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 px-6 bg-blue-50">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-blue-800 mb-8">Our Mission & Vision</h2>
          <div className="grid md:grid-cols-2 gap-10 text-left">
            <div className="bg-white p-8 rounded-2xl shadow-sm">
              <h3 className="flex items-center text-xl font-semibold text-blue-700 mb-3">
                <HeartHandshake className="w-6 h-6 mr-2 text-blue-600" /> Mission
              </h3>
              <p className="text-gray-700 leading-relaxed">
                To facilitate access to education for all through inclusive, flexible, and high-quality 
                teacher training programs that empower learners and strengthen communities.
              </p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm">
              <h3 className="flex items-center text-xl font-semibold text-blue-700 mb-3">
                <GraduationCap className="w-6 h-6 mr-2 text-blue-600" /> Vision
              </h3>
              <p className="text-gray-700 leading-relaxed">
                To become a model college of education recognized for excellence, inclusivity, and 
                contribution to national educational development.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* What We Offer */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-blue-800 mb-8">What We Offer</h2>
          <p className="text-gray-700 max-w-3xl mx-auto leading-relaxed">
            CCEK offers <b>Part-Time Nigeria Certificate in Education (NCE)</b> programs in the following disciplines:
          </p>
          <ul className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 mt-6 text-gray-700 text-left max-w-4xl mx-auto list-disc list-inside">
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
          <p className="text-gray-700 leading-relaxed mt-6 max-w-3xl mx-auto">
            Our college ensures a friendly learning environment, with qualified and responsive lecturers, 
            updated facilities, and modern instructional resources.
          </p>
        </div>
      </section>

      {/* Unique Qualities */}
      <section className="py-20 px-6 bg-blue-50">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-blue-800 mb-6">Why We Are Unique</h2>
          <p className="text-gray-700 leading-relaxed max-w-3xl mx-auto">
            CCEK stands out through our commitment to inclusiveness, affordability, and flexible access to education.
            We offer student-friendly policies that make quality education achievable for everyone.
          </p>

          <div className="mt-10 grid sm:grid-cols-3 gap-6">
            {[
              { title: "Installment Payment Options", icon: "💳" },
            ].map((item, i) => (
              <div
                key={i}
                className="bg-white rounded-xl shadow p-6 text-center hover:shadow-md transition"
              >
                <div className="text-4xl mb-3">{item.icon}</div>
                <h3 className="font-semibold text-blue-700">{item.title}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partnerships */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-blue-800 mb-6">Partnerships & Collaboration</h2>
          <p className="text-gray-700 leading-relaxed">
            We invite ministries, agencies, NGOs, and organizations to partner with us in 
            promoting accessible education. Through such collaboration, we can open doors 
            of opportunity for students, foster sponsorships, and advance educational policies nationwide.
          </p>
        </div>
      </section>

    </main>
  );
}
