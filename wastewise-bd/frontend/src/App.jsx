import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Classifier from './pages/Classifier'
import PolicyQuery from './pages/PolicyQuery'
import DisposalSites from './pages/DisposalSites'
import UploadDocs from './pages/UploadDocs'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/"          element={<Home />} />
        <Route path="/classify"  element={<Classifier />} />
        <Route path="/query"     element={<PolicyQuery />} />
        <Route path="/sites"     element={<DisposalSites />} />
        <Route path="/upload"    element={<UploadDocs />} />
      </Routes>
    </Layout>
  )
}
