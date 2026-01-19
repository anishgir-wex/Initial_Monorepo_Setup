import type { NextPage } from 'next';
import Head from 'next/head';
import dynamic from 'next/dynamic';

// Dynamically import the Form component
const Form = dynamic(() => import('../features/form'), {
  ssr: false,
});

const FormPage: NextPage = () => {
  return (
    <>
      <Head>
        <title>Form</title>
        <meta name="description" content="Form component" />
      </Head>
      <main>
        <Form />
      </main>
    </>
  );
};

export default FormPage;


