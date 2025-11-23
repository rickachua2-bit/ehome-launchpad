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

interface TransactionReceiptProps {
  userName: string;
  transactionType: 'credit' | 'debit';
  amount: string;
  description: string;
  reference: string;
  transactionId: string;
  date: string;
  status: string;
  paymentMethod?: string;
  balanceAfter?: string;
}

export const TransactionReceipt = ({
  userName,
  transactionType,
  amount,
  description,
  reference,
  transactionId,
  date,
  status,
  paymentMethod,
  balanceAfter,
}: TransactionReceiptProps) => (
  <Html>
    <Head />
    <Preview>Transaction Receipt - {description}</Preview>
    <Body style={main}>
      <Container style={container}>
        {/* Header with Logo */}
        <Section style={header}>
          <Img
            src="https://nkqqwzehyakeegrockyt.supabase.co/storage/v1/object/public/assets/logo.png"
            alt="eHomes Nigeria"
            style={logo}
          />
          <Heading style={companyName}>eHomes Nigeria</Heading>
          <Text style={tagline}>Your Trusted Real Estate Partner</Text>
        </Section>

        <Hr style={divider} />

        {/* Main Content */}
        <Section style={content}>
          <Heading style={h1}>Transaction Receipt</Heading>
          
          <Text style={greeting}>Hello {userName},</Text>
          
          <Text style={text}>
            {transactionType === 'credit' 
              ? 'Your wallet has been successfully credited!' 
              : 'Your transaction has been processed.'}
          </Text>

          {/* Transaction Amount Box */}
          <Section style={amountBox}>
            <Text style={amountLabel}>
              {transactionType === 'credit' ? 'Amount Received' : 'Amount Paid'}
            </Text>
            <Text style={amountValue}>
              {transactionType === 'credit' ? '+' : '-'}{amount}
            </Text>
            <Text style={statusBadge}>{status.toUpperCase()}</Text>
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
              {balanceAfter && (
                <tr>
                  <td style={detailLabel}>Balance After:</td>
                  <td style={detailValue}>{balanceAfter}</td>
                </tr>
              )}
            </table>
          </Section>

          {/* Important Info */}
          <Section style={infoBox}>
            <Text style={infoTitle}>Important Information:</Text>
            <ul style={infoList}>
              <li>This is an electronically generated receipt.</li>
              <li>Please keep this email for your records.</li>
              <li>For inquiries, contact us within 30 days.</li>
            </ul>
          </Section>
        </Section>

        <Hr style={divider} />

        {/* Footer */}
        <Section style={footer}>
          <Text style={footerText}>
            Thank you for trusting eHomes Nigeria
          </Text>
          <Text style={footerText}>
            <Link href="https://www.ehomesng.com" style={link}>www.ehomesng.com</Link>
          </Text>
          <Text style={footerText}>
            <Link href="mailto:support@ehomesng.com" style={link}>support@ehomesng.com</Link> | 
            +234 (0) 800 000 0000
          </Text>
          <Text style={copyright}>
            © {new Date().getFullYear()} eHomes Nigeria Limited. All rights reserved.
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
);

export default TransactionReceipt;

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
  padding: '32px 24px',
  textAlign: 'center' as const,
  backgroundColor: '#10b981',
};

const logo = {
  margin: '0 auto',
  height: '48px',
};

const companyName = {
  color: '#ffffff',
  fontSize: '28px',
  fontWeight: 'bold',
  margin: '12px 0 4px',
};

const tagline = {
  color: '#ffffff',
  fontSize: '14px',
  margin: '0',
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
  margin: '24px 0 16px',
  textAlign: 'center' as const,
};

const greeting = {
  color: '#374151',
  fontSize: '16px',
  margin: '16px 0',
};

const text = {
  color: '#4b5563',
  fontSize: '14px',
  lineHeight: '24px',
  margin: '8px 0',
};

const amountBox = {
  backgroundColor: '#f0fdf4',
  border: '2px solid #10b981',
  borderRadius: '8px',
  padding: '24px',
  margin: '24px 0',
  textAlign: 'center' as const,
};

const amountLabel = {
  color: '#6b7280',
  fontSize: '14px',
  fontWeight: '600',
  margin: '0 0 8px',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.05em',
};

const amountValue = {
  color: '#059669',
  fontSize: '36px',
  fontWeight: 'bold',
  margin: '8px 0',
};

const statusBadge = {
  display: 'inline-block',
  backgroundColor: '#10b981',
  color: '#ffffff',
  padding: '6px 16px',
  borderRadius: '20px',
  fontSize: '12px',
  fontWeight: '600',
  margin: '12px 0 0',
};

const detailsSection = {
  margin: '24px 0',
};

const detailsTitle = {
  color: '#1f2937',
  fontSize: '18px',
  fontWeight: '600',
  margin: '0 0 16px',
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
  padding: '8px 0',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.05em',
  width: '40%',
};

const detailValue = {
  color: '#1f2937',
  fontSize: '14px',
  padding: '8px 0',
  fontWeight: '500',
};

const infoBox = {
  backgroundColor: '#fef3c7',
  border: '1px solid #fbbf24',
  borderRadius: '8px',
  padding: '16px 20px',
  margin: '24px 0',
};

const infoTitle = {
  color: '#92400e',
  fontSize: '14px',
  fontWeight: '600',
  margin: '0 0 8px',
};

const infoList = {
  color: '#78350f',
  fontSize: '13px',
  lineHeight: '20px',
  margin: '0',
  paddingLeft: '20px',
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
  fontWeight: '500',
};

const copyright = {
  color: '#9ca3af',
  fontSize: '11px',
  margin: '16px 0 0',
};
