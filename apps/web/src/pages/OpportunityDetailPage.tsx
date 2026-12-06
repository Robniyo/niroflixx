import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Briefcase, ArrowLeft, Calendar, MapPin, Globe, Users, Video, MessageCircle, Wallet, ExternalLink, CheckCircle, Bookmark, Share2 } from 'lucide-react';
import api from '../services/api';
import DOMPurify from 'dompurify';
import toast from 'react-hot-toast';

export default function OpportunityDetailPage() {
  const { id } = useParams();
  const [opp, setOpp] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'requirements' | 'benefits' | 'apply'>('overview');

  useEffect(() => {
    if (!id) return;
    api.get(`/opportunities/${id}`)
      .then(r => setOpp(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="pt-32 pb-16 text-center"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full mx-auto" /></div>;
  if (!opp) return <div className="pt-32 pb-16 text-center"><h1 className="text-2xl font-bold">Opportunity Not Found</h1><Link to="/opportunities" className="text-primary-600 mt-4 inline-block">Back to Opportunities</Link></div>;

  const isClosed = opp.computedStatus === 'CLOSED';
  const hasAssistance = opp.assistancePrice && opp.assistancePrice > 0;

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: opp.title, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  return (
    <div className="pt-28 pb-16 bg-secondary-50/30 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        
        <Link to="/opportunities" className="flex items-center gap-2 text-sm font-medium text-secondary-500 hover:text-primary-600 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Opportunities
        </Link>

        {/* Main Card */}
        <div className={`bg-white rounded-3xl border border-secondary-100 shadow-xl overflow-hidden ${isClosed ? 'opacity-90' : ''}`}>
          
          {/* Header Section (Image Left, Info Right on Desktop) */}
          <div className="flex flex-col md:flex-row">
            {/* Image */}
            <div className="md:w-2/5 h-64 md:h-auto relative bg-secondary-100">
              {opp.coverImage ? (
                <img src={opp.coverImage} alt={opp.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center"><Briefcase className="w-16 h-16 text-secondary-300" /></div>
              )}
              <div className="absolute top-4 left-4 flex gap-2">
                <span className="bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-bold text-primary-700 shadow-sm uppercase tracking-wide">
                  {opp.type?.replace('_', ' ')}
                </span>
                {isClosed && <span className="bg-danger text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-sm">Closed</span>}
              </div>
            </div>

            {/* Core Info */}
            <div className="p-6 md:p-8 md:w-3/5 flex flex-col justify-center">
              <h1 className="text-2xl md:text-3xl font-extrabold text-secondary-900 leading-tight mb-2">{opp.title}</h1>
              <p className="text-lg font-medium text-secondary-500 mb-6">{opp.organization}</p>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-2 text-sm text-secondary-600">
                  <MapPin className="w-5 h-5 text-primary-600" />
                  <span>{opp.country} {opp.city ? `, ${opp.city}` : ''}</span>
                </div>
                <div className="flex items-center gap-2 text-sm font-medium text-danger">
                  <Calendar className="w-5 h-5" />
                  <span>Deadline: {opp.deadline ? new Date(opp.deadline).toLocaleDateString() : 'Open'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-secondary-600">
                  <Briefcase className="w-5 h-5 text-primary-600" />
                  <span>{opp.educationLevel || 'Any Level'}</span>
                </div>
              </div>

              <div className="flex gap-3 mt-2">
                <button onClick={handleShare} className="flex items-center gap-2 px-4 py-2 bg-secondary-100 text-secondary-700 rounded-lg text-sm font-semibold hover:bg-secondary-200 transition-colors">
                  <Share2 className="w-4 h-4" /> Share
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-secondary-100 text-secondary-700 rounded-lg text-sm font-semibold hover:bg-secondary-200 transition-colors">
                  <Bookmark className="w-4 h-4" /> Save
                </button>
              </div>
            </div>
          </div>

          {/* Tabs Section */}
          <div className="border-t border-secondary-100 bg-secondary-50/50">
            <div className="flex overflow-x-auto hide-scrollbar border-b border-secondary-200 px-6 pt-2">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'requirements', label: 'Requirements' },
                { id: 'benefits', label: 'Benefits' },
                { id: 'apply', label: 'How to Apply' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-6 py-4 text-sm font-bold whitespace-nowrap transition-colors border-b-2 ${
                    activeTab === tab.id ? 'border-primary-600 text-primary-600 bg-white' : 'border-transparent text-secondary-500 hover:text-secondary-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="p-6 md:p-8 bg-white min-h-[300px]">
              {activeTab === 'overview' && (
                <div className="prose prose-sm md:prose-base max-w-none text-secondary-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(opp.description || '') }} />
              )}

              {activeTab === 'requirements' && (
                <div className="prose prose-sm md:prose-base max-w-none text-secondary-700" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(opp.requirements || '<p>No specific requirements provided.</p>') }} />
              )}

              {activeTab === 'benefits' && (
                <div className="prose prose-sm md:prose-base max-w-none text-secondary-700" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(opp.benefits || '<p>No specific benefits provided.</p>') }} />
              )}

              {activeTab === 'apply' && (
                <div className="space-y-6">
                  <div className="bg-primary-50 rounded-2xl p-6 border border-primary-100">
                    <h3 className="text-lg font-bold text-primary-900 mb-2 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-primary-600" /> Ready to Apply?
                    </h3>
                    <p className="text-sm text-primary-800 mb-6">
                      You can either apply directly on the official website, or let our team assist you with your application for a guaranteed better chance of success.
                    </p>
                    
                    <div className="flex flex-col sm:flex-row gap-4">
                      {opp.officialLink && !isClosed && (
                        <a href={opp.officialLink} target="_blank" rel="noopener noreferrer" className="flex-1 px-6 py-3.5 bg-white border border-primary-200 text-primary-700 rounded-xl font-bold hover:bg-primary-100 transition-colors flex items-center justify-center gap-2">
                          <ExternalLink className="w-5 h-5" /> Apply with Official Link
                        </a>
                      )}
                      
                      {hasAssistance && !isClosed && (
                        <button className="flex-1 px-6 py-3.5 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-colors flex items-center justify-center gap-2 shadow-md">
                          <Wallet className="w-5 h-5" /> Apply with Assistance (${opp.assistancePrice})
                        </button>
                      )}
                    </div>
                  </div>

                  {opp.youtubeLink && (
                    <div className="bg-red-50 rounded-2xl p-6 border border-red-100 flex items-start gap-4">
                      <Video className="w-8 h-8 text-red-600 flex-shrink-0" />
                      <div>
                        <h4 className="text-base font-bold text-red-900">Watch how to apply</h4>
                        <p className="text-sm text-red-700 mt-1 mb-3">See our step-by-step video guide on YouTube.</p>
                        <a href={opp.youtubeLink} target="_blank" rel="noopener noreferrer" className="inline-flex text-sm font-bold text-red-700 hover:underline items-center gap-1">
                          Watch Video <ArrowLeft className="w-4 h-4 rotate-180" />
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Community Footer */}
          <div className="bg-secondary-900 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-white">
              <h3 className="font-bold mb-1">Join our Community</h3>
              <p className="text-secondary-400 text-sm">Get alerts on new scholarships.</p>
            </div>
            <div className="flex gap-3">
              <a href="https://chat.whatsapp.com/IfZ4GF2gkYDCiFWrnuXFgp" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors">
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
              <a href="https://www.youtube.com/@FUTURESCHOLAR_S" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors">
                <Video className="w-4 h-4" /> YouTube
              </a>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}