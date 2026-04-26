/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './components/AuthProvider';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Compose } from './pages/Compose';
import { ReviewDetail } from './pages/ReviewDetail';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/compose" element={<Compose />} />
            <Route path="/review/:id" element={<ReviewDetail />} />
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  );
}
