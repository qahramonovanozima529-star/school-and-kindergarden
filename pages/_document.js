import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en" className="scroll-smooth">
      <Head>
        <meta charSet="utf-8" />
        <meta name="description" content="EduSafe Uzbekistan - The ultimate Education Trust Platform. Verify safety, read reviews, explore facilities, and find the perfect kindergarten or school for your child." />
        <meta name="keywords" content="EduSafe, Uzbekistan, Schools Tashkent, Kindergartens Tashkent, Safety Score, Education Trust, Compare schools, Tashkent education, Tashkent schools reviews" />
        <meta property="og:title" content="EduSafe Uzbekistan — Safe & Verified Kindergartens & Schools" />
        <meta property="og:description" content="Parents trust EduSafe to compare institutions, review safety scores, read parent feedback, and find top schools." />
        <meta property="og:type" content="website" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2280%22>🛡️</text></svg>" />
      </Head>
      <body className="antialiased bg-bg-light text-text-light dark:bg-bg-dark dark:text-text-dark min-h-screen">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
