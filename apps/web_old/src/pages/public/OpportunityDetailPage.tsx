import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Briefcase, ArrowLeft, Calendar, MapPin, Globe, Users, 
  Youtube, MessageCircle, Bookmark, Share2, X, CheckCircle,
  Wallet, ExternalLink
} from 'lucide-react';
import api from '@/services/api';
import Button from '@/components/ui/Button';
import DOMPurify from 'dompurify';
import toast from 'react-hot-toast';

export default function OpportunityDetailPage() {
  const { id } = useParams();
  const [opp, setOpp] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [imageZoomed, setImageZoomed] = useState(false);
  const [showAssistanceModal, setShowAssistanceModal] = useState(false);
  const [paymentForm, setPaymentForm] = useState({ phoneNumber: '', provider: 'MTN_MOMO_RWA' });
  const [submittingPayment, setSubmittingPayment] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.get(`/opportunities/${id}`)
      .then(r => setOpp(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading)
    return (
      <div className="pt-32 pb-16 text-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full mx-auto" />
      </div>
    );
  if (!opp)
    return (
      <div className="pt-32 pb-16 text-center">
        <h1 className="text-h2">Opportunity Not Found</h1>
        <Link to="/opportunities" className="text-primary-600 mt-4 inline-block">
          Back to Opportunities
        </Link>
      </div>
    );

  const computedStatus = opp.computedStatus;
  const isClosed = computedStatus === 'CLOSED';
  const badge = isClosed
    ? { text: 'Closed', color: 'bg-red-100 text-red-700' }
    : computedStatus === 'CLOSING_SOON'
    ? { text: 'Closing Soon', color: 'bg-yellow-100 text-yellow-700' }
    : null;

  // HANO: Reba niba assistancePrice ihari kandi > 0
  const hasAssistance = opp.assistancePrice && opp.assistancePrice > 0;

  const handleAssistancePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingPayment(true);
    try {
      await api.post('/payments/initiate', {
        resourceId: opp.id,
        phoneNumber: paymentForm.phoneNumber,
        amount: opp.assistancePrice, // <--- Koresha assistancePrice
        provider: paymentForm.provider,
      });
      toast.success('Payment initiated! Check your phone for the prompt.');
      setShowAssistanceModal(false);
    } catch (error) {
      toast.error('Failed to initiate payment');
    } finally {
      setSubmittingPayment(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: opp.title,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied!');
    }
  };

  return (
    <div className="pt-32 pb-16 bg-secondary-50/30">
      <style>{`
        .opp-page-wrap { width: 100%; max-width: 896px; margin: 0 auto; padding: 0 16px; box-sizing: border-box; }
        .opp-card { background: white; border-radius: 16px; border: 1px solid #E2E8F0; padding: 24px; box-sizing: border-box; width: 100%; max-width: 100%; }
        .opp-desc-wrap { overflow: hidden; }
        .opp-float-img { float: left; margin: 0 20px 12px 0; width: 220px; max-width: 45%; display: block; padding: 0; border: none; background: none; cursor: zoom-in; }
        .opp-float-img img { width: 100%; height: auto; display: block; border-radius: 8px; }
        @media (max-width: 640px) { .opp-float-img { float: none; width: 100%; max-width: 100%; margin: 0 0 16px 0; } }
        .opp-content { min-width: 0; word-wrap: break-word; overflow-wrap: anywhere; }
        .opp-content p, .opp-content ul, .opp-content ol, .opp-content h1, .opp-content h2, .opp-content h3, .opp-content h4, .opp-content blockquote, .opp-content pre { max-width: 100%; word-wrap: break-word; overflow-wrap: anywhere; word-break: break-word; }
        .opp-content a { word-break: break-all; color: #2563EB; text-decoration: underline; }
        .opp-content img { max-width: 100%; height: auto; }
        .opp-content table { width: 100%; table-layout: fixed; }
        .opp-content p { margin-bottom: 0.85rem; }
        .opp-content ul { list-style: disc; padding-left: 1.5rem; margin-bottom: 0.85rem; }
        .opp-content ol { list-style: decimal; padding-left: 1.5rem; margin-bottom: 0.85rem; }
        .opp-content li { margin-bottom: 0.25rem; }
        .opp-content h1, .opp-content h2, .opp-content h3, .opp-content h4 { font-weight: 600; margin: 1rem 0 0.5rem 0; }
        .opp-content strong { font-weight: 600; }
      `}</style>

      <div className="opp-page-wrap">
        <Link to="/opportunities" className="flex items-center gap-2 text-sm font-medium text-secondary-500 hover:text-primary-600 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Opportunities
        </Link>

        <div className={`opp-card ${isClosed ? 'opacity-90' : ''}`}>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="text-primary-700 font-semibold text-xs bg-primary-50 px-3 py-1 rounded-full uppercase tracking-wide">
              {opp.type?.replace('_', ' ')}
            </span>
            {badge && (
              <span className={`text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wide ${badge.color}`}>
                {badge.text}
              </span>
            )}
          </div>

          <h1 className="text-2xl md:text-3xl font-bold mt-2 mb-2 text-secondary-900 leading-tight" style={{ wordBreak: 'break-word' }}>
            {opp.title}
          </h1>
          <p className="text-lg text-secondary-600 mb-6" style={{ wordBreak: 'break-word' }}>
            {opp.organization}
          </p>

          <div className="flex flex-wrap gap-4 text-sm text-secondary-500 mb-8 bg-secondary-50 p-4 rounded-xl border border-secondary-100">
            {opp.country && (
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-primary-600" /> {opp.country} {opp.city ? `, ${opp.city}` : ''}
              </span>
            )}
            {opp.deadline && (
              <span className="flex items-center gap-1.5 font-medium text-danger">
                <Calendar className="w-4 h-4" /> Deadline: {new Date(opp.deadline).toLocaleDateString()}
              </span>
            )}
            {opp.educationLevel && (
              <span className="flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-primary-600" /> {opp.educationLevel}
              </span>
            )}
          </div>

          <div className="mb-8 p-4 bg-white border border-secondary-100 rounded-xl shadow-sm">
            <h3 className="text-sm font-bold text-secondary-900 mb-3 uppercase tracking-wider">Join our Community</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a href="https://chat.whatsapp.com/IfZ4GF2gkYDCiFWrnuXFgp" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors border border-green-200">
                <MessageCircle className="w-5 h-5" />
                <span className="font-semibold text-sm">Join WhatsApp Group</span>
              </a>
              <a href="https://whatsapp.com/channel/0029Vb9LzD6Jpe8hOXdMHq2b" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors border border-green-200">
                <Users className="w-5 h-5" />
                <span className="font-semibold text-sm">Follow WhatsApp Channel</span>
              </a>
              <a href="https://www.youtube.com/@FUTURESCHOLAR_S" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors border border-red-200 sm:col-span-2">
                <Youtube className="w-5 h-5" />
                <span className="font-semibold text-sm">Subscribe to our YouTube Channel</span>
              </a>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-lg font-bold text-secondary-900 mb-3">Description</h3>
            <div className="opp-desc-wrap text-secondary-600">
              {opp.coverImage && (
                <button onClick={() => setImageZoomed(true)} className="opp-float-img" aria-label="Zoom image">
                  <img src={opp.coverImage} alt={opp.title} />
                </button>
              )}
              <div className="opp-content" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(opp.description || '') }} />
            </div>
          </div>

          {opp.requirements && (
            <div className="mb-8">
              <h3 className="text-lg font-bold text-secondary-900 mb-3">Requirements</h3>
              <div className="opp-content text-secondary-600" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(opp.requirements) }} />
            </div>
          )}

          {opp.benefits && (
            <div className="mb-8">
              <h3 className="text-lg font-bold text-secondary-900 mb-3">Benefits</h3>
              <div className="opp-content text-secondary-600" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(opp.benefits) }} />
            </div>
          )}

          {opp.youtubeLink && (
            <div className="mt-8 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3">
               <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Youtube className="w-5 h-5 text-white" />
               </div>
               <div>
                 <h4 className="font-bold text-red-900 text-sm">Watch how to apply</h4>
                 <p className="text-red-700 text-xs mt-1 mb-2">See our step-by-step guide on YouTube before applying.</p>
                 <a href={opp.youtubeLink} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-red-700 hover:underline inline-block">
                   Watch Video &rarr;
                 </a>
               </div>
            </div>
          )}

          {/* ACTION BUTTONS - Hano ni ho tugomba guhindura */}
          <div className="mt-8 pt-8 border-t border-secondary-100 flex flex-wrap gap-3" style={{ clear: 'both' }}>
            {!isClosed && (
              <>
                {/* Buto ya "Apply with Assistance" iboneke GUSA niba assistancePrice > 0 */}
                {hasAssistance && (
                  <Button 
                    onClick={() => setShowAssistanceModal(true)} 
                    className="flex-1 sm:flex-none"
                    rightIcon={<Wallet className="w-4 h-4" />}
                  >
                    Apply with Assistance (${opp.assistancePrice})
                  </Button>
                )}
                
                {/* Buto ya "Apply with Link" iboneke GUSA niba officialLink ihari */}
                {opp.officialLink && (
                  <a href={opp.officialLink} target="_blank" rel="noopener noreferrer" className="flex-1 sm:flex-none">
                    <Button variant="outline" className="w-full" rightIcon={<ExternalLink className="w-4 h-4" />}>
                      Apply with Link
                    </Button>
                  </a>
                )}
              </>
            )}
            {isClosed && (
              <span className="text-sm text-red-600 font-medium py-2 px-4 bg-red-50 rounded-lg">This opportunity is closed</span>
            )}
            <button onClick={handleShare} className="p-3 bg-secondary-100 text-secondary-600 rounded-xl hover:bg-secondary-200 transition-colors">
              <Share2 className="w-5 h-5" />
            </button>
            <button className="p-3 bg-secondary-100 text-secondary-600 rounded-xl hover:bg-secondary-200 transition-colors">
              <Bookmark className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {imageZoomed && opp.coverImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setImageZoomed(false)}>
          <img src={opp.coverImage} alt={opp.title} className="max-w-full max-h-full object-contain cursor-zoom-out" />
        </div>
      )}

      {/* Apply with Assistance Modal - Iyi iboneke GUSA niba assistancePrice > 0 */}
      {showAssistanceModal && hasAssistance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowAssistanceModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-scale-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-secondary-900">Apply with Assistance</h3>
              <button onClick={() => setShowAssistanceModal(false)} className="p-1.5 hover:bg-secondary-50 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-secondary-500 mb-6">Our team will help you with your application for <strong>{opp.title}</strong>.</p>
            <form onSubmit={handleAssistancePayment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Phone Number (for payment)</label>
                <input 
                  type="tel" 
                  required 
                  value={paymentForm.phoneNumber} 
                  onChange={e => setPaymentForm({ ...paymentForm, phoneNumber: e.target.value })} 
                  className="w-full px-4 py-2.5 bg-secondary-50 border rounded-lg text-sm" 
                  placeholder="e.g. 0781123456"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Payment Provider</label>
                <select 
                  value={paymentForm.provider} 
                  onChange={e => setPaymentForm({ ...paymentForm, provider: e.target.value })}
                  className="w-full px-4 py-2.5 bg-secondary-50 border rounded-lg text-sm"
                >
                  <option value="MTN_MOMO_RWA">MTN Mobile Money</option>
                  <option value="AIRTEL_RWA">Airtel Money</option>
                </select>
              </div>
              <div className="bg-secondary-50 p-4 rounded-xl text-center">
                <p className="text-sm text-secondary-500 mb-1">Total Amount</p>
                <p className="text-2xl font-bold text-primary-600">${opp.assistancePrice}</p>
              </div>
              <Button type="submit" className="w-full" isLoading={submittingPayment}>
                Pay & Submit Application
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}