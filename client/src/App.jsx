import React, { useContext } from 'react';
import { AuthContext } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

function App() {
  const { user } = useContext(AuthContext);

  // Smart Authentication Router Guard
  return (
    <>
      {user ? <Dashboard /> : <Login />}
    </>
  );
}

export default App;