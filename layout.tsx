
export const metadata = { title: '51Talk AssistHub' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, Arial' }}>{children}</body>
    </html>
  );
}
