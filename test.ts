import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getStorage } from 'firebase-admin/storage';
import fs from 'fs';

async function testStorage() {
  try {
    const app = initializeApp({
      credential: applicationDefault(),
      storageBucket: 'bamboo-catalyst-l8kj5.firebasestorage.app'
    });
    
    const bucket = getStorage(app).bucket();
    const file = bucket.file('test.txt');
    await file.save('Hello world', {
      metadata: { contentType: 'text/plain' }
    });
    
    await file.makePublic();
    const url = file.publicUrl();
    console.log('Success!', url);
  } catch (e) {
    console.error('Error:', e);
  }
}

testStorage();
