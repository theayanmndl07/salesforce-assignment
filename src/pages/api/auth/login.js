import jsforce from 'jsforce';

export default function handler(req, res) {
  const oauth2 = new jsforce.OAuth2({
    clientId: process.env.SALESFORCE_CLIENT_ID,
    clientSecret: process.env.SALESFORCE_CLIENT_SECRET,
    redirectUri: process.env.SALESFORCE_CALLBACK_URL
  });
  
  // Redirect the user to the Salesforce login screen, requesting API access
  const authUrl = oauth2.getAuthorizationUrl({ scope: 'api refresh_token offline_access' });
  res.redirect(authUrl);
}