import type { NextPage } from 'next';
import Head from 'next/head';
import dynamic from 'next/dynamic';

// Dynamically import the Payments feature
const PaymentsApp = dynamic(() => import('../features/payments'), {
  ssr: false,
});

const Payments: NextPage = () => {
  return (
    <>
      <Head>
        <title>Payments</title>
        <meta name="description" content="Payments feature" />
      </Head>
      <main>
        <PaymentsApp />
      </main>
    </>
  );
};

export default Payments;


