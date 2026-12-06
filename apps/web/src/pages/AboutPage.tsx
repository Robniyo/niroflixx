import { Target, Users, Globe, CheckCircle } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="pt-24 pb-16 bg-secondary-50/30 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-5xl font-bold text-secondary-900 mb-4">About Future Scholars</h1>
          <p className="text-lg text-secondary-600 max-w-2xl mx-auto">
            We are a unified education and opportunities platform dedicated to helping students and professionals unlock their full potential.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-2xl border border-secondary-100 shadow-sm text-center">
            <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Target className="w-6 h-6 text-primary-600" />
            </div>
            <h3 className="font-bold text-lg mb-2">Our Mission</h3>
            <p className="text-sm text-secondary-500">To make global opportunities accessible to everyone, everywhere.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-secondary-100 shadow-sm text-center">
            <div className="w-12 h-12 bg-accent-50 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Globe className="w-6 h-6 text-accent-600" />
            </div>
            <h3 className="font-bold text-lg mb-2">Our Vision</h3>
            <p className="text-sm text-secondary-500">A world where education and career growth have no boundaries.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-secondary-100 shadow-sm text-center">
            <div className="w-12 h-12 bg-success-light rounded-xl flex items-center justify-center mx-auto mb-4">
              <Users className="w-6 h-6 text-success-dark" />
            </div>
            <h3 className="font-bold text-lg mb-2">Our Community</h3>
            <p className="text-sm text-secondary-500">Thousands of learners and professionals growing together.</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-secondary-100 p-8 shadow-sm">
          <h2 className="text-2xl font-bold mb-4">Why Choose Us?</h2>
          <ul className="space-y-4">
            {[
              'Verified and trusted scholarship opportunities from around the world.',
              'Expert guidance and professional application assistance.',
              'A supportive community of like-minded individuals.',
              'Continuous updates on jobs, internships, and tech news.'
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-primary-600 mt-0.5 flex-shrink-0" />
                <span className="text-secondary-600">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}