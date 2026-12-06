export default function TermsPage() {
  return (
    <div className="pt-24 pb-16 bg-secondary-50/30 min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <h1 className="text-3xl font-bold mb-8 text-secondary-900">Terms of Service</h1>
        <div className="bg-white rounded-2xl border border-secondary-100 p-8 shadow-sm prose prose-sm max-w-none text-secondary-600">
          <p>Last updated: {new Date().toLocaleDateString()}</p>
          <h2>1. Acceptance of Terms</h2>
          <p>By accessing and using Future Scholars, you accept and agree to be bound by the terms and provision of this agreement.</p>
          <h2>2. Use of Service</h2>
          <p>You agree to use our services only for lawful purposes and in accordance with these Terms.</p>
          <h2>3. User Accounts</h2>
          <p>You are responsible for maintaining the confidentiality of your account and password.</p>
          <h2>4. Modifications</h2>
          <p>We reserve the right to modify these terms at any time. Your continued use of the service constitutes acceptance of those changes.</p>
        </div>
      </div>
    </div>
  );
}