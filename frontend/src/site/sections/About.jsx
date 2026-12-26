import React from 'react';
import { questions } from '../data';

/** Who Umesh is and what clients ask first, in plain text that is always open */
const About = () => (
  <section className="about">
    <div className="about-me">
      <h2>Motion graphics artist and video editor in Gurugram</h2>
      <p>
        I’m Umesh Kumar, and I work from Gurugram (Gurgaon) in Delhi NCR, India. I have worked in studios and
        marketing teams since 2021, including more than two years as senior motion graphics artist at Content Studio.
      </p>
      <p>I’m also an AI video editor: I make films, product videos and ads with generative AI. I’m open to new projects.</p>
    </div>
    <dl>
      {questions.map(([question, answer]) => (
        <div key={question}>
          <dt>{question}</dt>
          <dd>{answer}</dd>
        </div>
      ))}
    </dl>
  </section>
);

export default About;
