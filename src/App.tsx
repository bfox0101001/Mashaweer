import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ClientView } from './components/ClientView';
import { DriverView } from './components/DriverView';
import { AdminView } from './components/AdminView';
import { LoginView } from './components/LoginView';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginView />} />
        <Route path="/client" element={<ClientView />} />
        <Route path="/driver" element={<DriverView />} />
        <Route path="/admin" element={<AdminView />} />
      </Routes>
    </BrowserRouter>
  );
}
