import {initializeApp, getApps, getApp, FirebaseOptions} from 'firebase/app';

const firebaseConfig: FirebaseOptions = {
  apiKey: "AIzaSyB5eTEQh8pVmX5rGq2ph6I216I2Bbvb0A0",
  authDomain: "studio-4890234446-fe778.firebaseapp.com",
  projectId: "studio-4890234446-fe778",
  storageBucket: "studio-4890234446-fe778.appspot.com",
  messagingSenderId: "28099332983",
  appId: "1:28099332983:web:eb5f3fb9abbc5ded9a6f72",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export {app, firebaseConfig};
