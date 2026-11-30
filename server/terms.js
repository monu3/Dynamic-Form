// Versioned so acceptance can be proven later. Update the version whenever the text changes.
export const TERMS_VERSION = '2026-11-30';

export const termsDocument = {
  version: TERMS_VERSION,
  effectiveDate: '2026-11-30',
  sections: [
    {
      heading: '1. Who we are',
      body: 'Formwright is a form building and response collection service operated from Nepal. These terms govern your use of the website, the admin dashboard, and the public forms you publish.'
    },
    {
      heading: '2. Your account',
      body: 'You must provide accurate organization and contact details, keep your password confidential, and be authorized to accept these terms for your organization. You are responsible for activity under your account. We may suspend accounts used for spam, harassment, unlawful content, or attacks on other systems.'
    },
    {
      heading: '3. Subscription and payments',
      body: 'Starter is free. Paid plans are billed in Nepalese Rupees through eSewa. A plan is active for 30 days from a successful payment and then returns to Starter until renewed. Prices shown at checkout are final for that billing period. Refunds are handled case by case at the published contact address; nothing here removes rights you have under applicable Nepali law.'
    },
    {
      heading: '4. Your forms and data',
      body: 'You own the forms you create and the responses you collect. You must have permission from respondents for the personal data you collect and must publish a privacy notice where required. Uploaded files are stored in our Cloudinary account under folders derived from your organization and form. We use collected data only to deliver the service, prevent abuse, and meet legal obligations.'
    },
    {
      heading: '5. Availability and limits',
      body: 'We aim to keep the service available but do not guarantee uninterrupted operation. Plan limits on forms and monthly responses are enforced. We may change features with reasonable notice; we will not reduce paid limits during an active billing period.'
    },
    {
      heading: '6. Public links',
      body: 'Forms you publish are reachable at /<organization>/<form> and can be shared by link or QR. Do not publish forms that collect sensitive data without appropriate safeguards. You may pause collection at any time from the dashboard.'
    },
    {
      heading: '7. Changes and termination',
      body: 'We may update these terms; the current version and its effective date are always shown at registration. Continuing to use Formwright after an update means you accept the new version. You may stop using the service at any time; sections about ownership, payments already made, and liability survive termination.'
    },
    {
      heading: '8. Contact',
      body: 'Questions, privacy requests, and billing disputes can be sent to support@formwright.app. These terms are governed by the laws of Nepal.'
    }
  ]
};
