//import React from "react";

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';

// Importation de tes 6 écrans
import Home from './pages/home';
import Catalogue from './pages/catalogue';
import VehicleDetail from './pages/car_detail';
import Contact from './pages/contact';
import Login from './pages/login';
import Dashboard from './pages/dashboard';
import Apropos from './pages/apropos';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 flex flex-col justify-between text-gray-800 ">
        {/* La barre de navigation restera visible sur toutes les pages */}
        <Navbar />

        {/* C'est ici que le contenu change dynamiquement selon l'URL */}
        <main className="grow lg:p-15">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalogue" element={<Catalogue />} />
            <Route path="/vehicles/:id" element={<VehicleDetail />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/about" element={<Apropos />} />
          </Routes>
        </main>

        {/* Un petit footer fixe pour habiller le bas de page */}
        <footer className="bg-gray-900 text-gray-400 py-4 text-center text-sm border-t border-gray-800">
          &copy; {new Date().getFullYear()} DealCarPro - Plateforme de gestion automobile de prestige.
        </footer>
      </div>
    </Router>
  );
}

export default App;