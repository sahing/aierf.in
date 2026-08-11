import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'Angel Institute (AIERF) | Higher Education & Student Credit Card Admissions',
  description: 'Angel Institute of Educational Research & Foundation (AIERF) provides direct college admission guidance, WBSCC loan support, and career counseling for Nursing, Medical, Engineering, Pharmacy, and Management streams.',
  keywords: 'Education Loan Assistance, Student Credit Card West Bengal, Scholarship Guidance, Career Counselling, Admission Consultancy, MBBS Admission, Nursing Admission, Engineering Admission',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
