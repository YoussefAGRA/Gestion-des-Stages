import React from 'react';
import Header from './components/Header';
import Home from './components/Home';
import Footer from './components/Footer';
import './App.css';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Register from './components/Register';
import Login from './components/Login';
import Contact from './components/Contact';
import PageTransition from './components/PageTransition';
import ApiTest from './components/ApiTest';
import PrivateRoute from './components/PrivateRoute';
import StudentDashboard from './components/student/Dashboard';
import ProfesseurDashboard from './components/teacher/Dashboard';
import AdminDashboard from './components/admin/AdminDashboard';

function AppContent() {
  const location = useLocation();
  const showFooter = location.pathname !== '/register' && location.pathname !== '/login' && !location.pathname.includes('/dashboard');
  const showMainHeader = location.pathname !== '/register' && location.pathname !== '/login' && !location.pathname.includes('/dashboard');

  return (
    <div className="app-container">
      {showMainHeader && <Header />}
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route 
            path="/" 
            element={
              <PageTransition>
                <Home />
              </PageTransition>
            } 
          />
          <Route 
            path="/register" 
            element={
              <PageTransition>
                <Register />
              </PageTransition>
            } 
          />
          <Route 
            path="/login" 
            element={
              <PageTransition>
                <Login />
              </PageTransition>
            } 
          />
          <Route 
            path="/contact" 
            element={
              <PageTransition>
                <Contact />
              </PageTransition>
            } 
          />
          <Route 
            path="/api-test" 
            element={
              <PageTransition>
                <ApiTest />
              </PageTransition>
            } 
          />
          <Route
            path="/student/dashboard"
            element={
              <PrivateRoute>
                <PageTransition>
                  <StudentDashboard />
                </PageTransition>
              </PrivateRoute>
            }
          />
          <Route
            path="/teacher/dashboard"
            element={
              <PrivateRoute>
                <PageTransition>
                  <ProfesseurDashboard />
                </PageTransition>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <PrivateRoute>
                <PageTransition>
                  <AdminDashboard />
                </PageTransition>
              </PrivateRoute>
            }
          />
        </Routes>
      </AnimatePresence>
      {showFooter && <Footer />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
