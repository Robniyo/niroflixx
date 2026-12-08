import { Link } from 'react-router-dom';
import {
  Target, Eye, GraduationCap, FileText, Users, Video, MessageCircle, ArrowRight, Compass,
  ShieldCheck, Sparkles, HeartHandshake, Search, Send, UserPlus, Phone, Mail, MapPin, Lightbulb,
} from 'lucide-react';
import Seo from '../components/Seo';

const WHAT_WE_DO = [
  { icon: Compass, title: 'Opportunities in one place', text: 'Scholarships, admissions, internships, jobs, grants, fellowships and competitions from around the world, gathered so you do not have to search everywhere.' },
  { icon: FileText, title: 'Clear, usable details', text: 'Every listing explains the deadline, who can apply, what you get, which documents you need and exactly how to apply.' },
  { icon: HeartHandshake, title: 'Help with your application', text: 'Optional support to prepare a strong CV, application letter and personal statement, and to guide you through the process.' },
  { icon: Video, title: 'Video guides', text: 'Step-by-step walkthroughs on our YouTube channel, so you can see how an application works before you start.' },
  { icon: MessageCircle, title: 'Alerts and community', text: 'Join our WhatsApp community to hear about new opportunities quickly and learn from other students.' },
  { icon: GraduationCap, title: 'Your own dashboard', text: 'Create a free account, save the opportunities you like and keep track of what you want to apply for.' },
];

const VALUES = [
  { icon: ShieldCheck, title: 'Honesty', text: 'We tell you what an opportunity offers and what it requires. We never promise a result that nobody can guarantee.' },
  { icon: Users, title: 'Access for everyone', text: 'Good information should not depend on who you know or where you live. We write for students from every background.' },
  { icon: Sparkles, title: 'Quality', text: 'We aim for accurate, up-to-date and well-presented listings, and we correct mistakes when we find them.' },
  { icon: HeartHandshake, title: 'Care', text: 'Behind every application is a person with a dream. We support you the way we would want to be supported.' },
];

const STEPS = [
  { icon: UserPlus, title: 'Create your account', text: 'Sign up for free, or continue with Google, in less than a minute.' },
  { icon: Search, title: 'Find what fits you', text: 'Search by type, country or study level, and save the opportunities you like.' },
  { icon: Send, title: 'Apply with confidence', text: 'Read the requirements, check the deadline, then apply yourself or ask us for help.' },
];

export default function AboutPage() {
  return (
    <div className="bg-secondary-50/40 min-h-screen">
      <Seo
        title="About Us"
        description="Future Scholars is an education and opportunities platform based in Kigali, Rwanda. We help students and young professionals find scholarships, admissions, internships and jobs, and apply with confidence."
        path="/about"
      />
      {/* hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary-50 via-white to-white border-b border-secondary-100">
        <div aria-hidden className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-primary-100/50 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-amber-100/40 blur-3xl" />
        <div className="relative max-w-4xl mx-auto text-center px-4 pt-16 pb-16">
          <span className="inline-flex items-center gap-2 bg-white border border-primary-100 text-primary-700 text-sm font-semibold px-4 py-1.5 rounded-full shadow-sm mb-6">
            <Sparkles className="w-4 h-4" /> About Future Scholars
          </span>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-secondary-900 tracking-tight leading-[1.1]">
            Opening doors to <span className="text-primary-600">education</span> and opportunity
          </h1>
          <p className="text-secondary-500 text-base md:text-lg mt-6 max-w-2xl mx-auto leading-relaxed">
            Future Scholars is a unified education and opportunities platform, proudly based in Kigali, Rwanda. We help students and young professionals discover scholarships, admissions, internships and jobs, and apply for them with clarity and confidence.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/opportunities" className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-bold px-7 py-3 rounded-full transition-colors">
              Explore opportunities <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/contact" className="inline-flex items-center gap-2 bg-white border border-secondary-200 hover:border-primary-600 hover:text-primary-600 text-secondary-700 font-semibold px-7 py-3 rounded-full transition-colors">
              Talk to our team
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-20">
        {/* who we are */}
        <section className="grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-secondary-900 tracking-tight mb-5">Who we are</h2>
            <div className="space-y-4 text-secondary-600 leading-relaxed">
              <p>
                Talented students miss life-changing opportunities every year. Usually it is not because they lack ability. It is because the right information did not reach them in time, was hard to understand, or came without guidance on how to apply.
              </p>
              <p>
                Future Scholars exists to change that. We gather opportunities from around the world, explain them in simple language, and walk with students through the application. Our goal is that where you come from should never decide whether you find, and win, the opportunity that fits you.
              </p>
              <p>
                We are an independent platform. We are not a scholarship provider and we do not select candidates. We make the path to those who do easier to find and easier to follow.
              </p>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-secondary-100 p-6">
              <span className="w-12 h-12 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center mb-4"><Target className="w-6 h-6" /></span>
              <h3 className="font-bold text-lg text-secondary-900 mb-2">Our mission</h3>
              <p className="text-sm text-secondary-500 leading-relaxed">To make education and career opportunities easy to find, easy to understand and possible to reach for every learner.</p>
            </div>
            <div className="bg-white rounded-2xl border border-secondary-100 p-6">
              <span className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4"><Eye className="w-6 h-6" /></span>
              <h3 className="font-bold text-lg text-secondary-900 mb-2">Our vision</h3>
              <p className="text-sm text-secondary-500 leading-relaxed">A world where every capable young person, in Rwanda, across Africa and beyond, can learn, grow and build the future they imagine.</p>
            </div>
          </div>
        </section>

        {/* what we do */}
        <section>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-secondary-900 tracking-tight">What we do</h2>
            <p className="text-secondary-500 mt-3">Everything you need to find an opportunity and move from "I wish" to "I applied".</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHAT_WE_DO.map(({ icon: Icon, title, text }) => (
              <div key={title} className="bg-white rounded-2xl border border-secondary-100 p-6 hover:shadow-lg hover:-translate-y-0.5 transition-all">
                <span className="w-12 h-12 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center mb-4"><Icon className="w-6 h-6" /></span>
                <h3 className="font-bold text-lg text-secondary-900 mb-2">{title}</h3>
                <p className="text-sm text-secondary-500 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* how it works */}
        <section>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-secondary-900 tracking-tight">How it works</h2>
            <p className="text-secondary-500 mt-3">Three simple steps, from your first search to your application.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <div key={title} className="relative bg-white rounded-2xl border border-secondary-100 p-6">
                <span className="absolute -top-3 left-6 bg-primary-600 text-white text-xs font-bold px-3 py-1 rounded-full">Step {i + 1}</span>
                <span className="w-12 h-12 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center mb-4 mt-2"><Icon className="w-6 h-6" /></span>
                <h3 className="font-bold text-lg text-secondary-900 mb-2">{title}</h3>
                <p className="text-sm text-secondary-500 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* values */}
        <section className="rounded-3xl bg-secondary-900 text-white p-8 sm:p-12">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">What we stand for</h2>
            <p className="text-white/70 mt-2">The values that guide every listing we publish and every message we answer.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <span className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center mb-3"><Icon className="w-5 h-5 text-primary-100" /></span>
                <h3 className="font-bold mb-1">{title}</h3>
                <p className="text-sm text-white/65 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* founder */}
        <section className="grid lg:grid-cols-[1fr_1.2fr] gap-8 items-center">
          <div className="bg-gradient-to-br from-primary-600 to-primary-700 rounded-3xl p-8 text-white">
            <span className="w-16 h-16 rounded-2xl bg-white/15 flex items-center justify-center text-2xl font-extrabold mb-5">RN</span>
            <h2 className="text-2xl font-extrabold">Robert NIYONKURU</h2>
            <p className="text-white/80 font-medium">Co-Founder, Future Scholars</p>
            <div className="mt-6 space-y-3 text-sm">
              <a href="tel:+250781199103" className="flex items-center gap-3 hover:underline"><Phone className="w-4 h-4" /> +250 781 199 103</a>
              <a href="mailto:info@fscholars.online" className="flex items-center gap-3 hover:underline"><Mail className="w-4 h-4" /> info@fscholars.online</a>
              <span className="flex items-center gap-3"><MapPin className="w-4 h-4" /> Kigali, Rwanda</span>
            </div>
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-secondary-900 tracking-tight mb-4">Built to serve learners</h2>
            <p className="text-secondary-600 leading-relaxed mb-4">
              Future Scholars was started with a simple belief: every learner deserves a fair chance to find the opportunity that can change their life. We combine careful research, clear writing and personal support so that students can move forward with confidence.
            </p>
            <p className="text-secondary-600 leading-relaxed">
              We are growing with the community we serve, and we welcome partners, institutions and organizations who share this mission. If you would like to work with us, we would be glad to hear from you.
            </p>
            <Link to="/contact" className="inline-flex items-center gap-2 mt-6 text-primary-600 font-bold hover:underline">
              Get in touch <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* notice */}
        <section className="bg-amber-50 border border-amber-100 rounded-2xl p-6 flex gap-4">
          <Lightbulb className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold text-secondary-900 mb-1">A note on how we work</h3>
            <p className="text-sm text-secondary-600 leading-relaxed">
              We do our best to keep every listing accurate, but deadlines and requirements can change. Always confirm the details on the official website before you apply. You can read more in our <Link to="/terms" className="text-primary-600 font-semibold hover:underline">Terms of Service</Link> and <Link to="/privacy" className="text-primary-600 font-semibold hover:underline">Privacy Policy</Link>.
            </p>
          </div>
        </section>

        {/* cta */}
        <section className="rounded-3xl bg-gradient-to-r from-primary-600 to-primary-700 text-white p-8 sm:p-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Your future is waiting</h2>
            <p className="text-white/80 mt-2">Create a free account, explore opportunities and take the next step toward the education and career you want.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/register" className="inline-flex items-center gap-2 bg-white text-primary-700 font-bold px-6 py-3 rounded-full hover:bg-primary-50 transition-colors">
              Get started <ArrowRight className="w-4 h-4" />
            </Link>
            <a href="https://chat.whatsapp.com/IfZ4GF2gkYDCiFWrnuXFgp" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-white/40 text-white font-semibold px-6 py-3 rounded-full hover:bg-white/10 transition-colors">
              <MessageCircle className="w-4 h-4" /> Join our community
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}