import jsforce from 'jsforce';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const token = req.cookies.sf_token;
  const url = req.cookies.sf_instance;
  const { ruleId, isActive } = req.body;

  if (!token || !url) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const conn = new jsforce.Connection({
    instanceUrl: url,
    accessToken: token
  });

  try {
    // 1. Fetch the FULL existing rule (formulas, messages, etc.)
    const existingRule = await conn.tooling.sobject('ValidationRule').retrieve(ruleId);

    // 2. Flip the 'active' switch inside its Metadata
    existingRule.Metadata.active = isActive;

    // 3. Send the complete rule back to Salesforce
    const result = await conn.tooling.sobject('ValidationRule').update({
      Id: existingRule.Id,
      FullName: existingRule.FullName,
      Metadata: existingRule.Metadata
    });
    
    res.status(200).json({ success: true, result });
  } catch (error) {
    console.error("Error toggling rule:", error);
    res.status(500).json({ error: error.message });
  }
}