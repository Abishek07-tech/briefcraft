import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { ClientReview } from './pages/ClientReview';
import { Dashboard } from './pages/Dashboard';
import { NewProject } from './pages/NewProject';
import { ProjectDetails } from './pages/ProjectDetails';

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/projects/new" element={<NewProject />} />
        <Route path="/projects/:id" element={<ProjectDetails />} />
        <Route path="/review/:token" element={<ClientReview />} />
      </Route>
    </Routes>
  );
}

export default App;

