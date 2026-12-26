import React from 'react';
import { Navigate, Route, Routes, useParams } from 'react-router';
import Shell from './site/Shell';
import Home from './site/pages/Home';
import Work from './site/pages/Work';
import NotFound from './site/pages/NotFound';
import Enquiry from './site/sections/Enquiry';
import { crafts } from './site/data';

// Links to the old gallery pages open the matching page
const oldCategories = { 'motion-graphic': 'motion', '3d': '3d', 'graphic-designing': 'design', 'camera-handling': 'camera' };
const OldGallery = () => {
  const type = oldCategories[useParams().category?.toLowerCase()];
  return <Navigate to={crafts.find((c) => c.id === type)?.path || '/portfolio'} replace />;
};

const App = () => (
  <Routes>
    <Route element={<Shell />}>
      <Route path="/" element={<Home />} />
      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="/portfolio" element={<Work />}>
        {crafts.map((c) => <Route key={c.id} path={c.path} element={null} />)}
      </Route>
      <Route path="/portfolio-single" element={<Navigate to="/portfolio" replace />} />
      <Route path="/preview/:category?" element={<OldGallery />} />
      <Route path="/contact" element={<Enquiry as="h1" />} />
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes>
);

export default App;
