import jsforce from 'jsforce';

export default async function handler(req, res) {
  // 1. Grab the secure cookies we set during login
  const token = req.cookies.sf_token;
  const url = req.cookies.sf_instance;

  if (!token || !url) {
    return res.status(401).json({ error: 'Not authenticated. Please log in again.' });
  }

  // 2. Re-establish the connection using those credentials
  const conn = new jsforce.Connection({
    instanceUrl: url,
    accessToken: token
  });

  try {
    // 3. Query the Tooling API specifically for Account Validation Rules
    const query = `SELECT Id, ValidationName, Active, Description FROM ValidationRule WHERE EntityDefinition.DeveloperName = 'Account'`;
    const result = await conn.tooling.query(query);
    
    res.status(200).json(result.records);
  } catch (error) {
    console.error("Error fetching rules:", error);
    res.status(500).json({ error: error.message });
  }
}