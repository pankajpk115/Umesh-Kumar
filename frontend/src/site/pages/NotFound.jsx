import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => (
  <section className="lost">
    <h1>This page was cut</h1>
    <p>The link may be old or mistyped. The work is still here.</p>
    <Link to="/portfolio" className="btn">See all work</Link>
  </section>
);

export default NotFound;
