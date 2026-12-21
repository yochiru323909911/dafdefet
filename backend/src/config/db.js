import { connect } from 'mongoose';

async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI is not configured. Set it in backend/.env.');
  }

  const encodedUri = encodeMongoCredentials(uri);
  await connect(encodedUri, {
    dbName: 'dafdefet'
  });
  console.log('Connected to MongoDB');
}

function encodeMongoCredentials(uri) {
  const schemeSeparator = uri.indexOf('://');
  const lastCredentialsSeparator = uri.lastIndexOf('@');

  if (schemeSeparator === -1 || lastCredentialsSeparator === -1) {
    return uri;
  }

  const credentialsStart = schemeSeparator + 3;
  const credentials = uri.slice(credentialsStart, lastCredentialsSeparator);
  const passwordSeparator = credentials.indexOf(':');

  if (passwordSeparator === -1) {
    return uri;
  }

  const username = credentials.slice(0, passwordSeparator);
  const password = credentials.slice(passwordSeparator + 1);
  const hostAndDatabase = uri.slice(lastCredentialsSeparator + 1);

  return `${uri.slice(0, schemeSeparator + 3)}${encodeURIComponent(username)}:${encodeURIComponent(password)}@${hostAndDatabase}`;
}

export { connectDB };
