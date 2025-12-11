import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';  // ← THIS MUST BE HERE
import './styles/main.css';
import './styles/social.css';
import './styles/community.css';
import './styles/message.css';
import './styles/account.css';
import './styles/auth.css';
import './styles/pop-up.css';
import './styles/MobileDesign.css';
import './styles/background.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);