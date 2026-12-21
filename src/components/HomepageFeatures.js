import React from 'react';
import Link from '@docusaurus/Link';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faCode, faLink, faDatabase, faPeopleGroup, faUserPlus, faBookOpen,
} from '@fortawesome/free-solid-svg-icons';
import styles from './HomepageFeatures.module.css';

const features = [
  {
    icon: faCode, title: 'Bring your own experiment', to: '/Adapt-pre-written-code-to-run-it-in-JATOS',
    text: 'Use jsPsych, OpenSesame or lab.js, or build your own study with HTML, CSS and JavaScript.',
  },
  {
    icon: faLink, title: 'Recruit participants', to: '/Run-your-Study-with-Study-Links',
    text: 'Share study links directly or recruit through platforms such as Prolific and MTurk.',
  },
  {
    icon: faDatabase, title: 'Control your data', to: '/Manage-Results',
    text: 'Choose where to store your data, inspect individual results and export them for analysis.',
  },
  {
    icon: faPeopleGroup, title: 'Run group studies', to: '/Group-Studies-Overview',
    text: 'Connect participants in real time for interactive tasks, from a two-player game to a group discussion.',
  },
  {
    icon: faUserPlus, title: 'Work with colleagues', to: '/Change-studys-members',
    text: 'Invite other researchers to edit a study together and give them access to its results.',
  },
  {
    icon: faBookOpen, title: 'Explore the Study Catalog', to: '/Study-Catalog',
    text: 'Start with an example, adapt a study shared by another researcher or publish your own.',
  },
];

const studies = [
  {
    title: 'Bistable Perception', image: 'Screenshot_bistable.png',
    text: 'Watch a video and report when your perception switches between two interpretations.',
  },
  {
    title: 'Dot Density Metacognition', image: 'Screenshot_dots_metacognition.png',
    text: 'Choose which display has more dots, then rate your confidence.',
  },
  {
    title: 'Simple Reaction Time Task with Resume on Reload', image: 'Screenshot_gonogo.png',
    text: 'See how a Go/No-Go task resumes where you left off after a browser reload.',
  },
];

const hosting = [
  {
    title: 'On your computer', text: 'Build and test a study locally before inviting participants.',
    link: 'Install JATOS locally', to: '/Installation',
  },
  {
    title: 'On MindProbe', text: 'Run online studies on a free hosted JATOS server without managing it yourself.',
    link: 'Visit MindProbe', to: 'https://mindprobe.eu/',
  },
  {
    title: 'On your own server', text: 'Host JATOS at your institution or with a cloud provider and manage access yourself.',
    link: 'Set up a server', to: '/Bring-your-JATOS-online',
  },
];

export default function HomepageFeatures() {
  return (
    <>
      <section className={`container ${styles.section}`}>
        <h2>What can I do with JATOS?</h2>
        <div className={styles.grid}>
          {features.map(({icon, title, to, text}) => (
            <div key={to}>
              <h3><Link to={to}><FontAwesomeIcon icon={icon} fixedWidth /> {title}</Link></h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>
      <section className={`container ${styles.section} ${styles.catalog}`}>
        <h2>Start with an existing study</h2>
        <p>Explore the Study Catalog, import a study into JATOS and adapt your copy to your research.</p>
        <div className={styles.grid}>
          {studies.map(({title, image, text}) => (
            <Link key={title} className={styles.study} to={`/Study-Catalog?q=${encodeURIComponent(title)}`}>
              <img src={`/img/example-studies/${image}`} alt="" loading="lazy" />
              <h3>{title}</h3>
              <p>{text}</p>
            </Link>
          ))}
        </div>
        <Link className="button button--primary" to="/Study-Catalog">Browse Study Catalog</Link>
      </section>
      <section className={styles.hosting}>
        <div className={`container ${styles.section}`}>
          <h2>Where can I run JATOS?</h2>
          <div className={styles.grid}>
            {hosting.map(({title, text, to, link}) => (
              <div key={to}>
                <h3>{title}</h3>
                <p>{text}</p>
                <Link to={to}>{link} →</Link>
              </div>
            ))}
          </div>
          <p className={styles.credit}>
            MindProbe is sponsored by the <a href="https://www.escop.eu/">European Society for Cognitive Psychology</a> (ESCoP),
            whose official journal is <em>Journal of Cognition</em>, and <a href="https://osdoc.cogsci.nl/">OpenSesame</a>.
          </p>
        </div>
      </section>
      <section className={`container ${styles.section} ${styles.community}`}>
        <h2>Built for the research community</h2>
        <p>
          JATOS is free and open source. If you use it in your research, please{' '}
          <a href="https://doi.org/10.1371/journal.pone.0130834">cite the JATOS paper</a>.
          You can also help other researchers by sharing a study or answering a question on the forum.
        </p>
        <div className={styles.communityLinks}>
          <Link to="/Papers-Citing-JATOS">Papers citing JATOS</Link>
          <a href="https://forum.cogsci.nl/categories/jatos">Community forum</a>
          <a href="https://github.com/JATOS/JATOS">Contribute on GitHub</a>
          <Link to="/Support-us">Support JATOS</Link>
        </div>
      </section>
    </>
  );
}
