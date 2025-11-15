import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import AddCandidateForm from './components/AddCandidateForm';
import EditCandidateForm from './components/EditCandidateForm';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/candidates/add" element={<AddCandidateForm />} />
          <Route path="/candidates/:id/edit" element={<EditCandidateForm />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
