import type { NextPage } from 'next';
import Head from 'next/head';

const Home: NextPage = () => {
  return (
    <>
      <Head>
        <title>Home</title>
        <meta name="description" content="Home page" />
      </Head>
      <main>
        <h1>Welcome</h1>
        <p>This is the home page.</p>
      </main>
    </>
  );
};

export default Home;


