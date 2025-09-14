// src/components/TermAndPrivacy.tsx

// =====================================================================
// TERMS OF SERVICE
// =====================================================================
export const TermsContent = () => (
  <div className="space-y-4 text-sm">
    <p className="text-xs text-gray-500">Last updated: August 4, 2025</p>

    <h3 className="text-xl font-bold">CineChao Service Terms of Use</h3>

    <p>Welcome to CineChao! Please read these Terms of Use ("Terms") carefully before using our website, mobile app, and any services provided by CineChao (collectively, the "Services").</p>
    <p>By creating an account or using our Services, you agree to be bound by these Terms and our Privacy Policy.</p>

    <h4 className="text-lg font-semibold mt-4">1. User Account</h4>
    <ul className="list-disc list-inside space-y-2 pl-4">
      <li><strong>Registration Requirements:</strong> You must be at least 13 years old to create an account. If you are between 13 and 18, you confirm that you have parental or guardian consent.</li>
      <li><strong>Account Security:</strong> You are fully responsible for all activity under your account. Please keep your password confidential and do not share your account. Notify us immediately if you suspect unauthorized access.</li>
      <li><strong>Accurate Information:</strong> You agree to provide true, current, and complete information during registration and update it when it changes.</li>
    </ul>

    <h4 className="text-lg font-semibold mt-4">2. Ticket Booking and Transactions</h4>
    <ul className="list-disc list-inside space-y-2 pl-4">
      <li><strong>Transaction Confirmation:</strong> Your booking is only confirmed when you receive a confirmation email or see your ticket details in the "My Tickets" section of the app.</li>
      <li><strong>Ticket Pricing and Payment:</strong> Ticket prices are publicly listed and may include taxes and fees as required. We use reputable third-party payment gateways. You agree to their terms when processing payments.</li>
      <li><strong>Refund/Cancellation Policy:</strong> Purchased tickets may not be refunded, canceled, or exchanged, unless otherwise stated for specific promotions or in case of errors by the theater. Please verify your movie, showtime, and theater details before completing payment.</li>
      <li><strong>Theater Regulations:</strong> By purchasing tickets through CineChao, you agree to comply with all theater rules (e.g., age classifications C13, C16, C18, no recording, maintaining decorum).</li>
    </ul>

    <h4 className="text-lg font-semibold mt-4">3. Membership Program</h4>
    <p>The terms of our membership program, including earning points, redeeming rewards, and other benefits, are detailed on a separate membership page and are an integral part of these Terms.</p>

    <h4 className="text-lg font-semibold mt-4">4. Prohibited Conduct</h4>
    <p>You may not:</p>
    <ul className="list-disc list-inside space-y-2 pl-4">
      <li>Use the Services for any illegal or fraudulent purpose.</li>
      <li>Attempt to interfere with, disrupt, or gain unauthorized access to CineChao's servers.</li>
      <li>Use automated tools (bots, spiders) to collect data from the Services without our permission.</li>
      <li>Impersonate others or provide false information.</li>
    </ul>

    <h4 className="text-lg font-semibold mt-4">5. Intellectual Property</h4>
    <p>All content on the Services, including logos, designs, text, graphics, and software, is the property of CineChao or our partners and is protected by intellectual property laws. You may not copy, modify, or redistribute any part of the Services without written permission.</p>

    <h4 className="text-lg font-semibold mt-4">6. Disclaimers and Limitation of Liability</h4>
    <p>The Services are provided "as is". We do not guarantee uninterrupted or error-free service. To the fullest extent permitted by law, CineChao will not be liable for any indirect, incidental, or consequential damages arising from your use of the Services.</p>

    <h4 className="text-lg font-semibold mt-4">7. Changes to the Terms</h4>
    <p>We reserve the right to update these Terms at any time. We will notify you of significant changes. Your continued use of the Services after changes take effect indicates your acceptance of the new Terms.</p>

    <h4 className="text-lg font-semibold mt-4">8. Contact</h4>
    <p>If you have any questions about these Terms, please contact us at: support@cinechao.com.</p>
  </div>
);

// =====================================================================
// PRIVACY POLICY
// =====================================================================
export const PrivacyPolicyContent = () => (
  <div className="space-y-4 text-sm">
    <p className="text-xs text-gray-500">Last updated: August 4, 2025</p>

    <h3 className="text-xl font-bold">CineChao Privacy Policy</h3>

    <p>CineChao ("we") is committed to protecting your privacy. This policy explains how we collect, use, disclose, and safeguard your personal information when you use our Services.</p>

    <h4 className="text-lg font-semibold mt-4">1. Information We Collect</h4>
    <p>We collect the following types of information:</p>
    <ul className="list-disc list-inside space-y-2 pl-4">
      <li><strong>Information You Provide:</strong> When you register, you give us information such as your full name, username, (hashed) password, email address, phone number, and date of birth.</li>
      <li><strong>Transaction Information:</strong> When you purchase tickets, we collect details of the transaction, including the selected movie, showtime, and purchase history. We do not store your payment card information; it is securely handled by our payment partners.</li>
      <li><strong>Automatically Collected Information:</strong> When you use the Services, we automatically collect device and usage data, such as IP address, browser type, operating system, pages visited, and access times. We use cookies and similar tracking technologies to gather this information.</li>
    </ul>

    <h4 className="text-lg font-semibold mt-4">2. How We Use Your Information</h4>
    <p>We use the collected information for:</p>
    <ul className="list-disc list-inside space-y-2 pl-4">
      <li><strong>Service Provision and Management:</strong> To process ticket bookings, manage your account, and provide customer support.</li>
      <li><strong>Improvement and Personalization:</strong> To analyze usage patterns, enhance features, recommend movies you may like, and personalize your experience.</li>
      <li><strong>Communications:</strong> To send you transactional notices (such as booking confirmations), service updates, and marketing communications (if you opt in). You can opt out of marketing emails at any time.</li>
      <li><strong>Security and Compliance:</strong> To prevent fraud, ensure the security of our Services, and comply with legal obligations.</li>
    </ul>

    <h4 className="text-lg font-semibold mt-4">3. Information Sharing</h4>
    <p>We do not sell or rent your personal data to third parties. We only share it in the following circumstances:</p>
    <ul className="list-disc list-inside space-y-2 pl-4">
      <li><strong>With Service Providers:</strong> We share information with partners that help operate the Services, such as payment processors, cloud hosting providers, and analytics services. These parties are permitted to use your data only for the tasks they perform for us.</li>
      <li><strong>With Theaters:</strong> We may share necessary information (e.g., name and booking code) with theaters to validate your tickets.</li>
      <li><strong>As Required by Law:</strong> We may disclose information when legally obligated or to protect the rights, property, or safety of CineChao, our users, or the public.</li>
    </ul>

    <h4 className="text-lg font-semibold mt-4">4. Data Security</h4>
    <p>We implement reasonable physical, technical, and administrative safeguards to protect your information from unauthorized access, use, or disclosure. For example, we use SSL encryption for data transmission. However, no method of transmission or electronic storage is completely secure.</p>

    <h4 className="text-lg font-semibold mt-4">5. Your Rights</h4>
    <p>You have the right to access, correct, or request deletion of your personal information. You can also opt out of marketing communications. You may exercise these rights through your account settings or by contacting us.</p>

    <h4 className="text-lg font-semibold mt-4">6. Children's Privacy</h4>
    <p>Our Services are not intended for children under 13 years old. We do not knowingly collect personal data from children under this age. If we become aware of such data, we will take steps to delete it.</p>

    <h4 className="text-lg font-semibold mt-4">7. Policy Updates</h4>
    <p>This Privacy Policy may be updated from time to time. We will notify you of changes by posting the revised policy here and updating the "Last updated" date.</p>

    <h4 className="text-lg font-semibold mt-4">8. Contact</h4>
    <p>If you have any questions or concerns about this Privacy Policy, please contact us at: privacy@cinechao.com.</p>
  </div>
);
