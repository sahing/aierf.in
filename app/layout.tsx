import type {Metadata} from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Career Lift Consultancy | Job Placement & College Admissions',
  description: 'Career Lift Consultancy provides direct recruitment job placement drives, college admission guidance, WBSCC loan support, and career counseling.',
  keywords: 'Career Lift Consultancy, Education Loan Assistance, Student Credit Card West Bengal, Job Placement Kolkata, Urgent Jobs, Career Counselling, Nursing Admission',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
