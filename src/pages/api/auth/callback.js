import jsforce from 'jsforce';

export default async function handler(req, res) {
  const { code } = req.query;
  
  const oauth2 = new jsforce.OAuth2({
    clientId: process.env.SALESFORCE_CLIENT_ID,
    clientSecret: process.env.SALESFORCE_CLIENT_SECRET,
    redirectUri: process.env.SALESFORCE_CALLBACK_URL
  });

  const conn = new jsforce.Connection({ oauth2 : oauth2 });
  
  try {
    // Exchange the code for an access token
    await conn.authorize(code);
    
    // Store the token and instance URL securely in HTTP-only cookies
    res.setHeader('Set-Cookie', [
      `sf_token=${conn.accessToken}; Path=/; HttpOnly; SameSite=Lax`,
      `sf_instance=${conn.instanceUrl}; Path=/; HttpOnly; SameSite=Lax`
    ]);
    
    // Send the user to the dashboard
    res.redirect('/dashboard');
  } catch (err) {
    console.error("Authentication Error:", err);
    res.status(500).send('Authentication Error. Check your server console.');
  }
}