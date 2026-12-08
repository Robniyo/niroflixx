import { Link } from 'react-router-dom';
import LegalLayout, { P, UL, Callout, type LegalSection } from '../components/LegalLayout';

const sections: LegalSection[] = [
  {
    id: 'introduction',
    title: 'Introduction',
    body: (
      <>
        <P>
          Your privacy matters to us. This Privacy Policy explains what personal information Future Scholars ("we", "us") collects when you use fscholars.online (the "Platform"), why we collect it, how we use and protect it, and what choices you have.
        </P>
        <P>
          Future Scholars is based in Kigali, Rwanda, and is responsible for the personal information described in this policy. By using the Platform you confirm that you have read it. It should be read together with our <Link to="/terms" className="text-primary-600 font-semibold hover:underline">Terms of Service</Link>.
        </P>
      </>
    ),
  },
  {
    id: 'information-we-collect',
    title: 'Information we collect',
    body: (
      <>
        <P>We collect only the information we need to run the Platform and to help you. This depends on how you use it.</P>
        <P><strong className="text-secondary-900">Information you give us</strong></P>
        <UL
          items={[
            'Account details: your first and last name, username, email address and password (we store a protected, scrambled version of your password, never the password itself).',
            'Profile and contact details you choose to add, such as a phone number.',
            'Information and documents you provide when you ask for application assistance, such as a CV, certificates or a personal statement.',
            'Messages you send us through the contact form, email or WhatsApp.',
            'Your email address if you subscribe to alerts or updates.',
          ]}
        />
        <P><strong className="text-secondary-900">Information from Google sign-in</strong></P>
        <P>
          If you choose to sign in with Google, we receive your name, email address and profile picture from Google, and a Google account identifier. We do not receive your Google password.
        </P>
        <P><strong className="text-secondary-900">Information collected automatically</strong></P>
        <UL
          items={[
            'Technical details such as your browser type, device, approximate location based on your network, pages visited and the time of your visit.',
            'The date and time of your last sign-in, and security information that helps us protect accounts.',
            'Notifications you receive and opportunities you view or save.',
          ]}
        />
      </>
    ),
  },
  {
    id: 'how-we-use',
    title: 'How we use your information',
    body: (
      <>
        <P>We use your personal information to:</P>
        <UL
          items={[
            'create and manage your account, and let you sign in securely;',
            'show you opportunities, remember the ones you save and send you notifications about new listings;',
            'provide the services you ask for, including application assistance;',
            'reply to your questions and requests;',
            'send important service messages, such as a welcome email or a password reset link;',
            'keep the Platform safe, prevent fraud and abuse, and fix technical problems;',
            'understand how the Platform is used so that we can improve it;',
            'meet our legal obligations.',
          ]}
        />
        <P>
          We process your information because it is needed to provide the service you request, because you have given your consent (which you can withdraw at any time), because the law requires it, or because it serves our legitimate interests in running a safe and useful Platform, as long as those interests do not override your rights.
        </P>
      </>
    ),
  },
  {
    id: 'cookies',
    title: 'Cookies and similar technologies',
    body: (
      <>
        <P>We keep our use of cookies and local storage to what is needed for the Platform to work:</P>
        <UL
          items={[
            <>
              <strong className="text-secondary-900">Sign-in cookie.</strong> When you sign in, we set a secure cookie that keeps you signed in. It is not readable by scripts on the page and lasts for up to 24 hours.
            </>,
            <>
              <strong className="text-secondary-900">Local storage in your browser.</strong> Features such as "Save" remember your saved opportunities on your device. This information stays in your browser.
            </>,
          ]}
        />
        <P>
          You can block or delete cookies and stored data in your browser settings. If you do, some features, such as staying signed in, may stop working.
        </P>
      </>
    ),
  },
  {
    id: 'sharing',
    title: 'Who we share information with',
    body: (
      <>
        <P>We do not sell your personal information. We share it only in these situations:</P>
        <UL
          items={[
            'With service providers who help us run the Platform on our behalf, such as providers of hosting, database storage, image storage, email delivery, sign-in (Google) and payments. They may use your information only to provide their service to us.',
            'When you ask us to: for example, when you request application assistance and we need to prepare or submit materials for you.',
            'When the law requires it, or when we need to protect the rights, safety or property of our users, our team or the public.',
            'If Future Scholars is ever reorganized or transferred, in which case your information would stay protected under a policy at least as protective as this one.',
          ]}
        />
      </>
    ),
  },
  {
    id: 'transfers',
    title: 'Where your information is stored',
    body: (
      <>
        <P>
          Our service providers may store and process information on servers located in other countries. When this happens, we take reasonable steps to make sure your information stays protected and is handled in line with this policy and the data protection laws that apply to us, including Rwanda's law on the protection of personal data and privacy.
        </P>
      </>
    ),
  },
  {
    id: 'retention',
    title: 'How long we keep your information',
    body: (
      <>
        <P>
          We keep your personal information only for as long as we need it for the purposes in this policy, for example while your account is active, while we provide a service you asked for, or as the law requires. When we no longer need it, we delete it or make it anonymous. You can ask us to delete your account and related information at any time.
        </P>
      </>
    ),
  },
  {
    id: 'security',
    title: 'How we protect your information',
    body: (
      <>
        <P>We use sensible technical and organizational measures to protect your information, including:</P>
        <UL
          items={[
            'encrypted connections (HTTPS) between your browser and the Platform;',
            'password protection that stores only a scrambled version of each password;',
            'secure sign-in cookies that scripts on the page cannot read;',
            'limited access, so that only people who need your information to do their work can see it.',
          ]}
        />
        <Callout>
          No system is completely secure. Please choose a strong, unique password, keep it private, and tell us immediately if you think your account has been misused.
        </Callout>
      </>
    ),
  },
  {
    id: 'your-rights',
    title: 'Your rights and choices',
    body: (
      <>
        <P>You have rights over your personal information. You can ask us to:</P>
        <UL
          items={[
            'tell you what information we hold about you, and give you a copy;',
            'correct information that is wrong or incomplete;',
            'delete your information or your account;',
            'stop or limit certain uses of your information;',
            'withdraw your consent, where we rely on it, without affecting what we did before you withdrew it;',
            'stop sending you emails or alerts, using the unsubscribe option or by contacting us.',
          ]}
        />
        <P>
          To use any of these rights, contact us using the details below. We may need to confirm who you are before we act on your request, and we will reply as soon as we reasonably can. If you are not satisfied with how we handle your information, you also have the right to complain to the competent data protection authority in Rwanda.
        </P>
      </>
    ),
  },
  {
    id: 'children',
    title: 'Children',
    body: (
      <>
        <P>
          The Platform is intended for students and young professionals. If you are under 18, please use it only with the permission and guidance of a parent or guardian. We do not knowingly collect personal information from young children. If you believe a child has given us personal information without permission, please contact us and we will delete it.
        </P>
      </>
    ),
  },
  {
    id: 'third-party-links',
    title: 'Links to other websites',
    body: (
      <>
        <P>
          Our listings link to official websites, application portals and social media. These sites have their own privacy practices, which we do not control. Please read their policies before giving them any personal information.
        </P>
      </>
    ),
  },
  {
    id: 'changes-privacy',
    title: 'Changes to this policy',
    body: (
      <>
        <P>
          We may update this policy from time to time. When we do, we will change the "Last updated" date at the top of the page, and we will tell you in a clear way if the changes are important.
        </P>
      </>
    ),
  },
  {
    id: 'contact-privacy',
    title: 'Contact us',
    body: (
      <>
        <P>For any question about this policy or your personal information, please contact us:</P>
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

export default function PrivacyPage() {
  return (
    <LegalLayout
      kind="privacy"
      title="Privacy Policy"
      intro="What we collect, why we collect it, and how we keep it safe. Explained clearly, with no hidden surprises."
      updated="8 December 2026"
      sections={sections}
    />
  );
}