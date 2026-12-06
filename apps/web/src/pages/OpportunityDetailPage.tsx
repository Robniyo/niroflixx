import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Briefcase, ArrowLeft, Calendar, MapPin, Globe, Users, Video, MessageCircle, Wallet, ExternalLink, CheckCircle } from 'lucide-react';
import api from '../services/api';
import DOMPurify from 'dompurify';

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

  const computedStatus = opp.computedStatus;
  const isClosed = computedStatus === 'CLOSED';
  const hasAssistance = opp.assistancePrice && opp.assistancePrice > 0;

  return (
    <div className="pt-32 pb-16 bg-secondary-50/30 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <Link to="/opportunities" className="flex items-center gap-2 text-sm font-medium text-secondary-500 hover:text-primary-600 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Opportunities
        </Link>

        <div className={`bg-white rounded-2xl border border-secondary-100 p-6 md:p-8 shadow-sm ${isClosed ? 'opacity-90' : ''}`}>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="text-primary-700 font-semibold text-xs bg-primary-50 px-3 py-1 rounded-full uppercase tracking-wide">{opp.type?.replace('_', ' ')}</span>
            {isClosed && <span className="text-xs px-3 py-1 rounded-full font-bold uppercase bg-red-100 text-red-700">Closed</span>}
          </div>

          <h1 className="text-2xl md:text-3xl font-bold mt-2 mb-2 text-secondary-900 leading-tight">{opp.title}</h1>
          <p className="text-lg text-secondary-600 mb-6">{opp.organization}</p>

          <div className="flex flex-wrap gap-4 text-sm text-secondary-500 mb-8 bg-secondary-50 p-4 rounded-xl border border-secondary-100">
            <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-primary-600" /> {opp.country} {opp.city ? `, ${opp.city}` : ''}</span>
            {opp.deadline && <span className="flex items-center gap-1.5 font-medium text-danger"><Calendar className="w-4 h-4" /> Deadline: {new Date(opp.deadline).toLocaleDateString()}</span>}
            {opp.educationLevel && <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4 text-primary-600" /> {opp.educationLevel}</span>}
          </div>

          {/* TABS NAVIGATION */}
          <div className="flex border-b border-secondary-200 mb-6 overflow-x-auto">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'requirements', label: 'Requirements' },
              { id: 'benefits', label: 'Benefits' },
              { id: 'apply', label: 'How to Apply' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-6 py-3 text-sm font-bold whitespace-nowrap transition-colors border-b-2 ${
                  activeTab === tab.id ? 'border-primary-600 text-primary-600' : 'border-transparent text-secondary-500 hover:text-secondary-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB CONTENT */}
          <div className="min-h-[200px]">
            {activeTab === 'overview' && (
              <div className="prose prose-sm max-w-none text-secondary-600">
                {opp.coverImage && <img src={opp.coverImage} alt={opp.title} className="w-full max-w-sm rounded-lg mb-4 float-left mr-4" />}
                <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(opp.description || '') }} />
              </div>
            )}

            {activeTab === 'requirements' && (
              <div className="prose prose-sm max-w-none text-secondary-600">
                {opp.requirements ? (
                  <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(opp.requirements) }} />
                ) : (
                  <p>No specific requirements provided.</p>
                )}
              </div>
            )}

            {activeTab === 'benefits' && (
              <div className="prose prose-sm max-w-none text-secondary-600">
                {opp.benefits ? (
                  <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(opp.benefits) }} />
                ) : (
                  <p>No specific benefits provided.</p>
                )}
              </div>
            )}

            {activeTab === 'apply' && (
              <div className="space-y-6">
                <div className="p-4 bg-primary-50 rounded-xl border border-primary-100">
                  <h3 className="font-bold text-primary-900 mb-2 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-primary-600" /> Ready to Apply?
                  </h3>
                  <p className="text-sm text-primary-800 mb-4">
                    You can either apply directly on the official website, or let our team assist you with your application for a guaranteed better chance of success.
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-3">
                    {opp.officialLink && !isClosed && (
                      <a href={opp.officialLink} target="_blank" rel="noopener noreferrer" className="flex-1 px-6 py-3 bg-white border border-primary-200 text-primary-700 rounded-xl font-semibold hover:bg-primary-100 transition-colors flex items-center justify-center gap-2">
                        <ExternalLink className="w-4 h-4" /> Apply with Official Link
                      </a>
                    )}
                    
                    {hasAssistance && !isClosed && (
                      <button className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors flex items-center justify-center gap-2">
                        <Wallet className="w-4 h-4" /> Apply with Assistance (${opp.assistancePrice})
                      </button>
                    )}
                  </div>
                </div>

                {opp.youtubeLink && (
                  <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3">
                    <Video className="w-6 h-6 text-red-600 mt-1" />
                    <div>
                      <h4 className="font-bold text-red-900 text-sm">Watch the Guide</h4>
                      <p className="text-red-700 text-xs mt-1 mb-2">See our step-by-step video guide on YouTube.</p>
                      <a href={opp.youtubeLink} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-red-700 hover:underline">
                        Watch Video &rarr;
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* COMMUNITY LINKS */}
          <div className="mt-12 pt-8 border-t border-secondary-100">
            <h3 className="text-sm font-bold text-secondary-900 mb-3 uppercase tracking-wider">Join our Community</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a href="https://chat.whatsapp.com/IfZ4GF2gkYDCiFWrnuXFgp" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 border border-green-200 transition-colors">
                <MessageCircle className="w-5 h-5" /><span className="font-semibold text-sm">Join WhatsApp Group</span>
              </a>
              <a href="https://www.youtube.com/@FUTURESCHOLAR_S" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 border border-red-200 transition-colors">
                <Video className="w-5 h-5" /><span className="font-semibold text-sm">YouTube Channel</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}