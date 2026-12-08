import { Link } from 'react-router-dom';
import LegalLayout, { P, UL, Callout, type LegalSection } from '../components/LegalLayout';

const sections: LegalSection[] = [
  {
    id: 'acceptance',
    title: 'Acceptance of these terms',
    body: (
      <>
        <P>
          Welcome to Future Scholars. These Terms of Service ("Terms") explain the rules for using our website at fscholars.online and the services we offer through it (together, the "Platform"). Future Scholars is operated from Kigali, Rwanda ("Future Scholars", "we", "us" or "our").
        </P>
        <P>
          By browsing the Platform, creating an account, signing in with Google, contacting us, or using any of our services, you confirm that you have read these Terms and agree to follow them. You should also read our <Link to="/privacy" className="text-primary-600 font-semibold hover:underline">Privacy Policy</Link>, which explains how we handle your personal information. If you do not agree with these Terms, please do not use the Platform.
        </P>
      </>
    ),
  },
  {
    id: 'about-platform',
    title: 'What Future Scholars is and is not',
    body: (
      <>
        <P>
          Future Scholars is an education and opportunities platform. We collect and publish information about scholarships, admissions, internships, jobs, grants, fellowships, competitions and similar opportunities, and we offer tools and optional support to help you find and apply for them.
        </P>
        <Callout>
          <strong>Please note:</strong> unless a listing clearly says otherwise, Future Scholars is not the provider of the opportunities we publish. The universities, governments, companies and organizations that offer them make all decisions about who is selected.
        </Callout>
        <UL
          items={[
            'We are not a university, an employer, an embassy or a government agency.',
            'We do not decide who receives a scholarship, a place, a job or any other award.',
            'We are not affiliated with the organizations whose opportunities we list, unless we say so on the listing.',
          ]}
        />
      </>
    ),
  },
  {
    id: 'eligibility',
    title: 'Who can use the Platform',
    body: (
      <>
        <P>
          You must be old enough to enter into a binding agreement under the laws that apply to you. If you are under 18, you may use the Platform only with the knowledge and permission of a parent or legal guardian, who is responsible for your use of it.
        </P>
        <P>
          You are responsible for making sure that your use of the Platform is lawful where you live, and that you meet the eligibility conditions of any opportunity you decide to apply for.
        </P>
      </>
    ),
  },
  {
    id: 'accounts',
    title: 'Your account and security',
    body: (
      <>
        <P>You can browse most of the Platform without an account. Some features, such as your dashboard, saved opportunities and application support, need one. When you register, or sign in with Google, you agree to:</P>
        <UL
          items={[
            'give accurate, current and complete information, and keep it up to date;',
            'keep your password and sign-in details private, and not share your account with anyone;',
            'tell us quickly if you think someone else has used your account without permission;',
            'accept responsibility for everything that happens under your account.',
          ]}
        />
        <P>
          We may ask you to confirm your identity or details if we need to protect your account or the Platform. You may stop using your account at any time, and you can ask us to delete it by contacting us.
        </P>
      </>
    ),
  },
  {
    id: 'listings',
    title: 'Opportunity listings and accuracy of information',
    body: (
      <>
        <P>
          We work to publish clear and useful information, including deadlines, eligibility, benefits and how to apply. We gather it from official sources where possible. Even so, opportunities change quickly: deadlines move, rules are updated and offers are withdrawn, often without notice.
        </P>
        <P>For this reason, you agree that:</P>
        <UL
          items={[
            'information on the Platform is provided for general guidance only;',
            'you will always check the details, requirements and deadlines on the official website of the organization before you apply or pay for anything;',
            'we do not guarantee that any listing is complete, current or error-free;',
            'a listing on the Platform is not a recommendation or endorsement of the provider, and not a promise that you will be selected.',
          ]}
        />
        <P>
          If you find incorrect or outdated information, please tell us through our <Link to="/contact" className="text-primary-600 font-semibold hover:underline">Contact page</Link> so that we can review and correct it.
        </P>
      </>
    ),
  },
  {
    id: 'services',
    title: 'Application assistance and paid services',
    body: (
      <>
        <P>
          Some listings offer an optional "Apply with assistance" service. With it, our team can help you prepare materials such as your CV, application letter or personal statement, and guide you through the application process. This service is optional. You can always apply yourself using the official link on the listing, at no cost to us.
        </P>
        <UL
          items={[
            'The price of the assistance service is shown on the listing before you commit to it.',
            'You agree to provide accurate and honest information and documents, and to review everything before it is submitted in your name.',
            'We provide guidance and support. We do not guarantee that your application will be accepted, shortlisted or awarded.',
            'The final decision always belongs to the organization offering the opportunity.',
            'If you believe you were charged incorrectly, contact us and we will review your case fairly.',
          ]}
        />
        <P>
          Payments may be handled by third-party payment providers, whose own terms and privacy policies apply to the payment itself. We do not ask you to share your card or mobile money PIN with us by message or email.
        </P>
      </>
    ),
  },
  {
    id: 'acceptable-use',
    title: 'Acceptable use',
    body: (
      <>
        <P>You agree to use the Platform responsibly. You must not:</P>
        <UL
          items={[
            'provide false, misleading or stolen information, documents or identities;',
            'use the Platform for anything unlawful, fraudulent, abusive, harassing or discriminatory;',
            'post or send spam, malware, or content that infringes the rights of others;',
            'try to gain unauthorized access to the Platform, other accounts, our servers or our data;',
            'interfere with how the Platform works, for example by overloading it or bypassing security measures;',
            'copy, scrape or resell our listings or content in bulk without our written permission;',
            'pretend to be Future Scholars, our team, or another organization.',
          ]}
        />
      </>
    ),
  },
  {
    id: 'your-content',
    title: 'Information and content you provide',
    body: (
      <>
        <P>
          You keep ownership of the information, documents and messages that you give us. By providing them, you allow us to use them only as needed to run the Platform and provide the services you ask for, for example to create your account, respond to your messages, or prepare your application when you request assistance.
        </P>
        <P>
          You are responsible for making sure that what you provide is accurate and that you have the right to share it. How we handle personal information is described in our <Link to="/privacy" className="text-primary-600 font-semibold hover:underline">Privacy Policy</Link>.
        </P>
      </>
    ),
  },
  {
    id: 'intellectual-property',
    title: 'Intellectual property',
    body: (
      <>
        <P>
          The Platform, including its design, text, logo, graphics, software, guides and the way our listings are written and organized, belongs to Future Scholars or its licensors and is protected by intellectual property laws. The name "Future Scholars" and our logo may not be used without our written permission.
        </P>
        <P>
          You may view and use the Platform for your own personal, non-commercial purposes, and you may share links to our pages. Names, logos and materials of the organizations we list belong to those organizations.
        </P>
      </>
    ),
  },
  {
    id: 'third-parties',
    title: 'Third-party links and services',
    body: (
      <>
        <P>
          The Platform contains links to other websites, such as official application portals, social media and video channels, and it works with service providers for hosting, sign-in, email and payments. We do not control these third parties and are not responsible for their content, availability, security or practices. Please read their terms and policies before you use them.
        </P>
      </>
    ),
  },
  {
    id: 'staying-safe',
    title: 'Staying safe from scams',
    body: (
      <>
        <P>Unfortunately, fake scholarship and job offers exist. To protect yourself:</P>
        <UL
          items={[
            'always confirm an opportunity on the official website of the organization;',
            'be careful with anyone who promises a guaranteed scholarship or job in return for money;',
            'never share your passwords, card details or mobile money PIN with anyone;',
            'remember that Future Scholars only charges for its own assistance services, and shows the price on the listing.',
          ]}
        />
        <P>If something looks suspicious, please contact us so we can help you check it.</P>
      </>
    ),
  },
  {
    id: 'disclaimers',
    title: 'Disclaimers',
    body: (
      <>
        <P>
          To the fullest extent allowed by law, the Platform and everything on it is provided "as is" and "as available". We do not promise that the Platform will always be available, uninterrupted, secure or free from errors, and we do not promise any particular result from using it, including any admission, scholarship, job or other award.
        </P>
      </>
    ),
  },
  {
    id: 'liability',
    title: 'Limitation of liability',
    body: (
      <>
        <P>
          To the fullest extent allowed by law, Future Scholars and its founders, team members and partners are not liable for indirect, incidental or consequential losses, for example a missed deadline, a rejected application, or a lost opportunity, that result from your use of, or inability to use, the Platform, or from relying on information published by third parties.
        </P>
        <P>
          Nothing in these Terms limits any right or liability that cannot lawfully be limited.
        </P>
      </>
    ),
  },
  {
    id: 'termination',
    title: 'Suspension and termination',
    body: (
      <>
        <P>
          We may suspend or close an account, or limit access to the Platform, if we reasonably believe these Terms have been broken, if you have given false information, if we are required to by law, or if it is needed to protect users or the Platform. Where it is reasonable, we will tell you why. You may stop using the Platform at any time.
        </P>
      </>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to these terms',
    body: (
      <>
        <P>
          We may update these Terms from time to time, for example when we add a new feature or when the law changes. When we do, we will change the "Last updated" date at the top of this page and, for important changes, tell you in a clear way. If you keep using the Platform after the changes take effect, you accept the updated Terms.
        </P>
      </>
    ),
  },
  {
    id: 'law',
    title: 'Governing law',
    body: (
      <>
        <P>
          These Terms are governed by the laws of the Republic of Rwanda. We encourage you to contact us first if you have a concern, so that we can try to resolve it directly and quickly. Any dispute that cannot be resolved this way will be handled by the competent courts of Rwanda, unless the law gives you the right to bring it elsewhere.
        </P>
      </>
    ),
  },
  {
    id: 'contact-terms',
    title: 'Contact us',
    body: (
      <>
        <P>If you have any questions about these Terms, please reach out:</P>
        <UL
          items={[
            <>Email: <a href="mailto:info@fscholars.online" className="text-primary-600 font-semibold hover:underline">info@fscholars.online</a></>,
            <>Phone and WhatsApp: <a href="tel:+250795064502" className="text-primary-600 font-semibold hover:underline">+250 795 064 502</a></>,
            'Address: Kigali, Rwanda',
          ]}
        />
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalLayout
      kind="terms"
      title="Terms of Service"
      intro="The rules for using Future Scholars, written in plain language, so you know what to expect from us and what we expect from you."
      updated="8 December 2026"
      sections={sections}
    />
  );
}