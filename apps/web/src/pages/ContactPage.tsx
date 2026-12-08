import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Phone, Mail, MapPin, MessageCircle, Video, Send, CheckCircle, AlertCircle, Loader2,
  ChevronDown, ArrowRight, Clock, HeartHandshake,
} from 'lucide-react';
import api from '../services/api';
import Seo from '../components/Seo';

const TOPICS = [
  'General question',
  'Help with an application',
  'Report a problem with a listing',
  'Partnership or advertising',
  'Technical problem with the website',
  'Feedback or suggestion',
];

const FAQS = [
  {
    q: 'How can I get help with my application?',
    a: 'Open the opportunity you are interested in and look for the "Apply with assistance" option, or send us a message here and choose "Help with an application". Tell us which opportunity you want to apply for and we will guide you.',
  },
  {
    q: 'I found wrong or outdated information. What should I do?',
    a: 'Please tell us. Choose "Report a problem with a listing" in the form, include the name of the opportunity, and describe what is incorrect. We will check it and correct it.',
  },
  {
    q: 'Can my organization publish an opportunity on Future Scholars?',
    a: 'Yes, we welcome partners. Choose "Partnership or advertising" in the form and tell us about your organization and the opportunity. We will get back to you to discuss the next steps.',
  },
  {
    q: 'What is the fastest way to reach you?',
    a: 'For quick questions, WhatsApp is usually the fastest way. For detailed questions or documents, email or the contact form works best.',
  },
];

const inputCls =
  'w-full px-4 py-3 bg-white border border-secondary-200 rounded-xl text-sm text-secondary-900 placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-100 focus:border-primary-600 transition-colors';

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) return setError('Please enter your name.');
    if (!isEmail(email.trim())) return setError('Please enter a valid email address.');
    if (message.trim().length < 10) return setError('Please write a little more in your message (at least 10 characters).');

    setStatus('sending');
    try {
      await api.post('/contact', {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        subject: topic,
        message: message.trim(),
      });
      setStatus('sent');
      setName(''); setEmail(''); setPhone(''); setMessage(''); setTopic(TOPICS[0]);
    } catch (err: any) {
      console.error('Contact form failed', err?.response?.status, err?.response?.data);
      setStatus('error');
      setError(
        err?.response?.data?.message ||
          'We could not send your message right now. Please try again, or reach us on WhatsApp or by email.'
      );
    }
  };

  const channels = [
    {
      icon: MessageCircle,
      title: 'WhatsApp',
      value: '+250 781 199 103',
      note: 'The fastest way to reach us',
      href: 'https://wa.me/250781199103?text=Hello%20Future%20Scholars%2C%20I%20need%20help%20with...',
      tone: 'bg-green-50 text-green-600',
    },
    {
      icon: Phone,
      title: 'Call us',
      value: '+250 795 064 502',
      note: 'Future Scholars help line',
      href: 'tel:+250795064502',
      tone: 'bg-primary-50 text-primary-600',
    },
    {
      icon: Mail,
      title: 'Email',
      value: 'info@fscholars.online',
      note: 'For detailed questions and documents',
      href: 'mailto:info@fscholars.online',
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      icon: MapPin,
      title: 'Visit us',
      value: 'Kigali, Rwanda',
      note: 'Open in Google Maps',
      href: 'https://www.google.com/maps/search/?api=1&query=Kigali%2C+Rwanda',
      tone: 'bg-rose-50 text-rose-600',
    },
  ];

  return (
    <div className="bg-secondary-50/40 min-h-screen pb-20">
      <Seo
        title="Contact Us"
        description="Get in touch with Future Scholars in Kigali, Rwanda. Ask about a scholarship, get help with your application, or work with us. WhatsApp, phone, email and a contact form."
        path="/contact"
      />
      {/* hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary-50 via-white to-white border-b border-secondary-100">
        <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-primary-100/50 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-amber-100/40 blur-3xl" />
        <div className="relative max-w-3xl mx-auto text-center px-4 pt-16 pb-14">
          <span className="inline-flex items-center gap-2 bg-white border border-primary-100 text-primary-700 text-sm font-semibold px-4 py-1.5 rounded-full shadow-sm mb-6">
            <HeartHandshake className="w-4 h-4" /> We are here to help
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-secondary-900 tracking-tight leading-[1.1]">
            Let's talk about <span className="text-primary-600">your future</span>
          </h1>
          <p className="text-secondary-500 text-base md:text-lg mt-5 max-w-2xl mx-auto leading-relaxed">
            Questions about a scholarship, help with your application, or an idea to work together? Send us a message and a real person from our team will reply.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-8 relative">
        {/* channels */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {channels.map(({ icon: Icon, title, value, note, href, tone }) => (
            <a
              key={title}
              href={href}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="group bg-white rounded-2xl border border-secondary-100 p-5 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all"
            >
              <span className={`w-11 h-11 rounded-xl flex items-center justify-center mb-3 ${tone}`}><Icon className="w-5 h-5" /></span>
              <p className="text-xs font-semibold text-secondary-400">{title}</p>
              <p className="font-bold text-secondary-900 break-words mt-0.5">{value}</p>
              <p className="text-xs text-secondary-500 mt-1">{note}</p>
            </a>
          ))}
        </div>

        {/* form + side */}
        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-8 mt-10 items-start">
          <section className="bg-white rounded-3xl border border-secondary-100 p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-extrabold text-secondary-900">Send us a message</h2>
            <p className="text-sm text-secondary-500 mt-1 mb-6">Fill in the form and we will get back to you as soon as we can.</p>

            {status === 'sent' ? (
              <div className="text-center py-10" role="status">
                <span className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4"><CheckCircle className="w-8 h-8" /></span>
                <h3 className="text-xl font-bold text-secondary-900">Message sent. Thank you!</h3>
                <p className="text-secondary-500 mt-2 max-w-sm mx-auto text-sm">We have received your message and will reply to the email address you gave us.</p>
                <button onClick={() => setStatus('idle')} className="mt-6 px-6 py-2.5 rounded-xl border border-secondary-200 text-sm font-semibold text-secondary-700 hover:bg-secondary-50">Send another message</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="block text-sm font-semibold text-secondary-900 mb-1.5">Your name <span className="text-red-500">*</span></span>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Full name" className={inputCls} />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-secondary-900 mb-1.5">Email <span className="text-red-500">*</span></span>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" className={inputCls} />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-secondary-900 mb-1.5">Phone / WhatsApp <span className="text-secondary-400 font-normal">(optional)</span></span>
                    <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="+250 ..." className={inputCls} />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-secondary-900 mb-1.5">What is it about?</span>
                    <select value={topic} onChange={(e) => setTopic(e.target.value)} className={inputCls}>
                      {TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </label>
                </div>
                <label className="block">
                  <span className="block text-sm font-semibold text-secondary-900 mb-1.5">Your message <span className="text-red-500">*</span></span>
                  <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={6} placeholder="Tell us how we can help. If it is about an opportunity, please include its name." className={`${inputCls} resize-y`} />
                </label>

                {error && (
                  <div role="alert" className="flex items-start gap-3 bg-red-50 border border-red-100 text-red-800 rounded-xl p-3.5 text-sm">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" /> <span>{error}</span>
                  </div>
                )}

                <button type="submit" disabled={status === 'sending'} className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-bold px-8 py-3.5 rounded-xl transition-colors disabled:opacity-60">
                  {status === 'sending' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                  {status === 'sending' ? 'Sending...' : 'Send message'}
                </button>
                <p className="text-xs text-secondary-400">
                  By sending this form you agree to our <Link to="/privacy" className="text-primary-600 hover:underline">Privacy Policy</Link>.
                </p>
              </form>
            )}
          </section>

          <aside className="space-y-5">
            <div className="bg-secondary-900 text-white rounded-3xl p-6 sm:p-8">
              <h2 className="text-lg font-bold mb-1">Join our community</h2>
              <p className="text-secondary-400 text-sm mb-5">Get alerts on new opportunities and watch our application guides.</p>
              <div className="space-y-3">
                <a href="https://chat.whatsapp.com/IfZ4GF2gkYDCiFWrnuXFgp" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 px-4 py-3 bg-green-600 hover:bg-green-700 rounded-xl text-sm font-semibold transition-colors">
                  <MessageCircle className="w-4 h-4" /> Join our WhatsApp group
                </a>
                <a href="https://www.youtube.com/@FUTURESCHOLAR_S" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 px-4 py-3 bg-red-600 hover:bg-red-700 rounded-xl text-sm font-semibold transition-colors">
                  <Video className="w-4 h-4" /> Watch on YouTube
                </a>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-secondary-100 p-6 sm:p-8">
              <h2 className="text-lg font-bold text-secondary-900 mb-4 flex items-center gap-2"><Clock className="w-5 h-5 text-primary-600" /> What happens next?</h2>
              <ol className="space-y-4 text-sm text-secondary-600">
                {[
                  'We read your message and send it to the right person on our team.',
                  'We reply to the email or number you gave us.',
                  'If you need application help, we guide you step by step.',
                ].map((t, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary-50 text-primary-700 text-xs font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                    <span className="leading-relaxed">{t}</span>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>

        {/* faq */}
        <section className="max-w-3xl mx-auto mt-16">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-secondary-900 tracking-tight">Before you write</h2>
            <p className="text-secondary-500 mt-2 text-sm">Quick answers to the questions we get most often.</p>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq, i) => {
              const open = openFaq === i;
              return (
                <div key={faq.q} className={`bg-white border rounded-xl overflow-hidden ${open ? 'border-primary-100 shadow-md' : 'border-secondary-100 shadow-sm'}`}>
                  <button onClick={() => setOpenFaq(open ? null : i)} aria-expanded={open} className="w-full flex items-center justify-between gap-4 p-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600">
                    <span className="font-bold text-secondary-900">{faq.q}</span>
                    <ChevronDown className={`w-5 h-5 shrink-0 text-secondary-400 transition-transform duration-300 ${open ? 'rotate-180 text-primary-600' : ''}`} />
                  </button>
                  {open && <div className="px-5 pb-5 text-secondary-600 leading-relaxed border-t border-secondary-50 pt-4 text-sm">{faq.a}</div>}
                </div>
              );
            })}
          </div>
          <p className="text-center text-sm text-secondary-500 mt-8">
            Want to know more about us? <Link to="/about" className="text-primary-600 font-semibold hover:underline inline-flex items-center gap-1">About Future Scholars <ArrowRight className="w-4 h-4" /></Link>
          </p>
        </section>
      </div>
    </div>
  );
}