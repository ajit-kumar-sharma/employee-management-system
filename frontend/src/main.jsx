import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { EmployeeProvider } from './context/EmployeeContext';
import { ThemeProvider } from './context/ThemeContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <EmployeeProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </EmployeeProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
