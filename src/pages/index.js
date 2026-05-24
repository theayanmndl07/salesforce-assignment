import Head from 'next/head';

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <Head>
        <title>Salesforce Metadata App</title>
      </Head>

      <main className="bg-white p-10 rounded-xl shadow-lg max-w-md w-full text-center border border-slate-200">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">Welcome</h1>
        <p className="text-slate-500 mb-8">
          Log in to manage your Salesforce Account Validation Rules.
        </p>

        <a
          href="/api/auth/login"
          className="inline-block w-full bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-blue-700 transition duration-200 ease-in-out shadow-sm"
        >
          Login with Salesforce
        </a>
      </main>
    </div>
  );
}