import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
  Hr,
} from 'npm:@react-email/components@0.0.22';
import * as React from 'npm:react@18.3.1';

interface AdminNotificationProps {
  userName: string;
  userEmail: string;
  transactionType: 'credit' | 'debit';
  amount: string;
  description: string;
  reference: string;
  transactionId: string;
  date: string;
  status: string;
  paymentMethod?: string;
  category?: string;
}

export const AdminNotification = ({
  userName,
  userEmail,
  transactionType,
  amount,
  description,
  reference,
  transactionId,
  date,
  status,
  paymentMethod,
  category,
}: AdminNotificationProps) => (
  <Html>
    <Head />
    <Preview>New Transaction Alert - {description}</Preview>
    <Body style={main}>
      <Container style={container}>
        {/* Header */}
        <Section style={header}>
          <Img
            src="https://nkqqwzehyakeegrockyt.supabase.co/storage/v1/object/public/assets/logo.png"
            alt="eHomes Nigeria"
            style={logo}
          />
          <Heading style={companyName}>eHomes Nigeria Admin</Heading>
        </Section>

        <Hr style={divider} />

        {/* Alert Badge */}
        <Section style={alertSection}>
          <Text style={alertBadge}>
            🔔 NEW TRANSACTION ALERT
          </Text>
        </Section>

        {/* Main Content */}
        <Section style={content}>
          <Heading style={h1}>Transaction Notification</Heading>
          
          <Text style={text}>
            A new transaction has been processed on the platform.
          </Text>

          {/* Transaction Summary */}
          <Section style={summaryBox}>
            <table style={summaryTable}>
              <tr>
                <td style={summaryLabel}>Type:</td>
                <td style={summaryValue}>
                  {transactionType === 'credit' ? '📥 Credit' : '📤 Debit'}
                </td>
              </tr>
              <tr>
                <td style={summaryLabel}>Amount:</td>
                <td style={{...summaryValue, color: transactionType === 'credit' ? '#059669' : '#dc2626', fontWeight: 'bold', fontSize: '18px'}}>
                  {transactionType === 'credit' ? '+' : '-'}{amount}
                </td>
              </tr>
              <tr>
                <td style={summaryLabel}>Status:</td>
                <td style={summaryValue}>
                  <span style={{
                    display: 'inline-block',
                    backgroundColor: status === 'completed' ? '#10b981' : '#f59e0b',
                    color: '#ffffff',
                    padding: '4px 12px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: '600',
                  }}>
                    {status.toUpperCase()}
                  </span>
                </td>
              </tr>
            </table>
          </Section>

          {/* User Details */}
          <Section style={detailsSection}>
            <Text style={detailsTitle}>User Information</Text>
            <table style={detailsTable}>
              <tr>
                <td style={detailLabel}>Name:</td>
                <td style={detailValue}>{userName}</td>
              </tr>
              <tr>
                <td style={detailLabel}>Email:</td>
                <td style={detailValue}>{userEmail}</td>
              </tr>
            </table>
          </Section>

          {/* Transaction Details */}
          <Section style={detailsSection}>
            <Text style={detailsTitle}>Transaction Details</Text>
            <table style={detailsTable}>
              <tr>
                <td style={detailLabel}>Description:</td>
                <td style={detailValue}>{description}</td>
              </tr>
              <tr>
                <td style={detailLabel}>Reference:</td>
                <td style={detailValue}>{reference}</td>
              </tr>
              <tr>
                <td style={detailLabel}>Transaction ID:</td>
                <td style={detailValue}>{transactionId}</td>
              </tr>
              <tr>
                <td style={detailLabel}>Date & Time:</td>
                <td style={detailValue}>{date}</td>
              </tr>
              {paymentMethod && (
                <tr>
                  <td style={detailLabel}>Payment Method:</td>
                  <td style={detailValue}>{paymentMethod}</td>
                </tr>
              )}
              {category && (
                <tr>
                  <td style={detailLabel}>Category:</td>
                  <td style={detailValue}>{category}</td>
                </tr>
              )}
            </table>
          </Section>

          {/* Action Button */}
          <Section style={buttonSection}>
            <Link
              href="https://702ae93e-a4a6-4cab-bb73-63eae976f3bd.lovableproject.com/dashboard/admin/payments"
              style={button}
            >
              View in Admin Dashboard
            </Link>
          </Section>
        </Section>

        <Hr style={divider} />

        {/* Footer */}
        <Section style={footer}>
          <Text style={footerText}>
            This is an automated notification from the eHomes Nigeria platform.
          </Text>
          <Text style={footerText}>
            <Link href="https://www.ehomesng.com" style={link}>www.ehomesng.com</Link>
          </Text>
          <Text style={copyright}>
            © {new Date().getFullYear()} eHomes Nigeria Limited. All rights reserved.
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
);

export default AdminNotification;

// Styles
const main = {
  backgroundColor: '#f6f9fc',
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '20px 0 48px',
  marginBottom: '64px',
  maxWidth: '600px',
};

const header = {
  padding: '24px',
  textAlign: 'center' as const,
  backgroundColor: '#1f2937',
};

const logo = {
  margin: '0 auto',
  height: '40px',
};

const companyName = {
  color: '#ffffff',
  fontSize: '20px',
  fontWeight: 'bold',
  margin: '12px 0 0',
};

const alertSection = {
  textAlign: 'center' as const,
  padding: '16px 0',
};

const alertBadge = {
  display: 'inline-block',
  backgroundColor: '#ef4444',
  color: '#ffffff',
  padding: '12px 24px',
  borderRadius: '24px',
  fontSize: '14px',
  fontWeight: '700',
  letterSpacing: '0.5px',
};

const divider = {
  borderColor: '#e5e7eb',
  margin: '24px 0',
};

const content = {
  padding: '0 24px',
};

const h1 = {
  color: '#1f2937',
  fontSize: '24px',
  fontWeight: 'bold',
  margin: '16px 0',
};

const text = {
  color: '#4b5563',
  fontSize: '14px',
  lineHeight: '24px',
  margin: '8px 0 24px',
};

const summaryBox = {
  backgroundColor: '#f9fafb',
  border: '2px solid #e5e7eb',
  borderRadius: '8px',
  padding: '20px',
  margin: '24px 0',
};

const summaryTable = {
  width: '100%',
  borderCollapse: 'collapse' as const,
};

const summaryLabel = {
  color: '#6b7280',
  fontSize: '14px',
  fontWeight: '600',
  padding: '8px 0',
  width: '40%',
};

const summaryValue = {
  color: '#1f2937',
  fontSize: '16px',
  padding: '8px 0',
  fontWeight: '500',
};

const detailsSection = {
  margin: '24px 0',
};

const detailsTitle = {
  color: '#1f2937',
  fontSize: '16px',
  fontWeight: '600',
  margin: '0 0 12px',
  borderBottom: '2px solid #e5e7eb',
  paddingBottom: '8px',
};

const detailsTable = {
  width: '100%',
  borderCollapse: 'collapse' as const,
};

const detailLabel = {
  color: '#6b7280',
  fontSize: '13px',
  fontWeight: '600',
  padding: '6px 0',
  width: '40%',
};

const detailValue = {
  color: '#1f2937',
  fontSize: '14px',
  padding: '6px 0',
};

const buttonSection = {
  textAlign: 'center' as const,
  margin: '32px 0',
};

const button = {
  backgroundColor: '#10b981',
  color: '#ffffff',
  padding: '12px 32px',
  borderRadius: '6px',
  fontSize: '14px',
  fontWeight: '600',
  textDecoration: 'none',
  display: 'inline-block',
};

const footer = {
  padding: '24px',
  textAlign: 'center' as const,
  backgroundColor: '#f9fafb',
};

const footerText = {
  color: '#6b7280',
  fontSize: '13px',
  margin: '4px 0',
};

const link = {
  color: '#10b981',
  textDecoration: 'none',
};

const copyright = {
  color: '#9ca3af',
  fontSize: '11px',
  margin: '16px 0 0',
};
