export default function PrivacyPage() {
  return (
    <div className="pt-24 pb-16 bg-secondary-50/30 min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <h1 className="text-3xl font-bold mb-8 text-secondary-900">Privacy Policy</h1>
        <div className="bg-white rounded-2xl border border-secondary-100 p-8 shadow-sm prose prose-sm max-w-none text-secondary-600">
          <p>Last updated: {new Date().toLocaleDateString()}</p>
          <h2>1. Information We Collect</h2>
          <p>We collect information you provide directly to us, such as when you create an account, update your profile, or apply for opportunities.</p>
          <h2>2. How We Use Your Information</h2>
          <p>We use the information we collect to provide, maintain, and improve our services, and to communicate with you.</p>
          <h2>3. Information Sharing</h2>
          <p>We do not share your personal information with third parties except as described in this policy.</p>
          <h2>4. Security</h2>
          <p>We take reasonable measures to help protect your personal information from loss, theft, misuse, and unauthorized access.</p>
        </div>
      </div>
    </div>
  );
}