import React from 'react';
import { Link } from 'react-router-dom';
import { slug } from './data';

/** Takes a visitor to the contact form with this piece of work attached */
const EnquireLink = ({ item, className, onClick }) => (
  <Link to={`/contact?like=${slug(item)}`} className={className} onClick={onClick}>I want something like this</Link>
);

export default EnquireLink;
