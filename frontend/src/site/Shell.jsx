import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { MotionConfig } from 'framer-motion';
import Cursor from './Cursor';
import { ViewerProvider } from './Viewer';
import { contact, crafts } from './data';
import { useHead } from './useHead';

const Header = () => {
  const [hidden, setHidden] = useState(false);
  const [top, setTop] = useState(true);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setTop(y < 40);
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 120);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="head" data-hidden={hidden} data-top={top}>
      <Link to="/" className="head-name">Umesh Kumar</Link>
      <nav aria-label="Main">
        <NavLink to="/portfolio">Work</NavLink>
        <NavLink to="/contact">Contact</NavLink>
      </nav>
    </header>
  );
};

const Footer = () => (
  <footer className="foot">
    <div>
      <a href={`mailto:${contact.email}`} className="foot-mail">{contact.email}</a>
      <p>© {new Date().getFullYear()} Umesh Kumar</p>
    </div>
    <ul>
      <li><Link to="/portfolio">All work</Link></li>
      {crafts.map((c) => <li key={c.id}><Link to={c.path}>{c.name}</Link></li>)}
    </ul>
    <ul>
      {contact.links.map(([name, url]) => (
        <li key={name}><a href={url} target="_blank" rel="noopener noreferrer">{name}</a></li>
      ))}
      <li><a href={contact.resume} download>Download résumé</a></li>
      <li>
        <a href="https://www.linkedin.com/in/pankaj-kumar7678/" target="_blank" rel="noopener noreferrer">Site developer</a>
      </li>
    </ul>
  </footer>
);

const Shell = () => {
  const { pathname } = useLocation();
  const main = useRef(null);
  // The pages of work are one page to look at: the pictures rearrange when the craft changes
  const place = pathname.startsWith('/portfolio') ? '/portfolio' : pathname;
  const last = useRef(place);
  useHead(pathname);

  // Start each page at the top and tell screen readers it changed
  useEffect(() => {
    if (last.current === place) {
      if (window.scrollY > window.innerHeight * 0.75) window.scrollTo(0, 0); // from a link at the bottom
      return;
    }
    last.current = place;
    window.scrollTo(0, 0);
    main.current.focus({ preventScroll: true });
  }, [place, pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <ViewerProvider>
        <a href="#main" className="skip">Skip to content</a>
        <Header />
        <main id="main" ref={main} tabIndex={-1} key={place}>
          <Outlet />
        </main>
        <Footer />
      </ViewerProvider>
      <Cursor />
    </MotionConfig>
  );
};

export default Shell;
