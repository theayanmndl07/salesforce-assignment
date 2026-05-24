import { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';

export default function Dashboard() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Fetches rules from our /api/rules/get endpoint
  const fetchMetadata = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/rules/get');
      if (res.status === 401) {
        alert("Session expired. Please log in again.");
        router.push('/');
        return;
      }
      const data = await res.json();
      setRules(data);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch metadata.");
    }
    setLoading(false);
  };

  // Toggles a specific rule via our /api/rules/toggle endpoint
  const toggleRule = async (ruleId, currentState) => {
    const newState = !currentState;
    
    // Optimistically update the UI so it feels fast
    setRules(rules.map(rule => rule.Id === ruleId ? { ...rule, Active: newState } : rule));

    try {
      const res = await fetch('/api/rules/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ruleId, isActive: newState })
      });
      
      if (!res.ok) throw new Error("Failed to update in Salesforce");
    } catch (err) {
      console.error(err);
      alert("Error saving to Salesforce. Reverting change.");
      // Revert UI if the API call failed
      setRules(rules.map(rule => rule.Id === ruleId ? { ...rule, Active: currentState } : rule));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <Head><title>Salesforce Dashboard</title></Head>
      
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-between items-center mb-8 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Account Validation Rules</h1>
            <p className="text-slate-500">Manage your Salesforce org metadata</p>
          </div>
          <div className="space-x-4">
            <button 
              onClick={fetchMetadata}
              disabled={loading}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? 'Fetching...' : 'Get Metadata'}
            </button>
            <button 
              onClick={() => router.push('/')}
              className="bg-slate-200 text-slate-700 px-6 py-2 rounded-lg font-semibold hover:bg-slate-300 transition"
            >
              Log Out
            </button>
          </div>
        </header>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {rules.length === 0 && !loading ? (
            <div className="p-8 text-center text-slate-500">
              Click "Get Metadata" to load validation rules from Salesforce.
            </div>
          ) : (
            <ul className="divide-y divide-slate-200">
              {rules.map((rule) => (
                <li key={rule.Id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-800">{rule.ValidationName}</h3>
                    <p className="text-sm text-slate-500 mt-1">{rule.Description || "No description provided."}</p>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${rule.Active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {rule.Active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                    
                    <button
                      onClick={() => toggleRule(rule.Id, rule.Active)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${rule.Active ? 'bg-blue-600' : 'bg-slate-300'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${rule.Active ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}