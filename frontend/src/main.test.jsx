import React from 'react'
import ReactDOM from 'react-dom/client'
import AppTest from './App.test.jsx'

console.log('main.test.jsx loaded');
console.log('Root element:', document.getElementById('root'));

try {
  const root = document.getElementById('root');
  if (!root) {
    console.error('Root element not found!');
    document.body.innerHTML = '<h1 style="color: red;">ERROR: Root element not found!</h1>';
  } else {
    ReactDOM.createRoot(root).render(
      <React.StrictMode>
        <AppTest />
      </React.StrictMode>,
    )
    console.log('React test app rendered successfully');
  }
} catch (error) {
  console.error('Error rendering React app:', error);
  document.body.innerHTML = '<h1 style="color: red;">ERROR: ' + error.message + '</h1>';
}
