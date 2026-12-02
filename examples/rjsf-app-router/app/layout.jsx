import './styles.css';

export const metadata = { title: 'Record labels' };

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
