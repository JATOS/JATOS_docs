import React from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faArrowRight, faDownload} from '@fortawesome/free-solid-svg-icons';
import HomepageFeatures from '../components/HomepageFeatures';
import styles from './index.module.css';

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout title="JATOS" description="Run online experiments and collect research data with JATOS, free and open-source software for online studies.">
      <main className={styles.home}>
        <header className={styles.hero}>
          <div className={`container ${styles.intro}`}>
            <div>
              <p className={styles.brand}>
                <img src="/img/jatos_logo_color.svg" alt="" />
                <span>{siteConfig.tagline}</span>
              </p>
              <h1>Run online studies with <span>JATOS</span></h1>
              <p className={styles.lead}>
                Host your experiments and collect research data.
                You choose where your data lives.
              </p>
              <div className={styles.actions}>
                <Link className="button button--primary button--lg" to="/Get-started">
                  Get started <FontAwesomeIcon icon={faArrowRight} />
                </Link>
                <Link className="button button--outline button--primary button--lg" to="/JATOS-Tryout-Server">
                  Try JATOS
                </Link>
              </div>
              <div className={styles.download}>
                <a href="https://github.com/JATOS/JATOS/releases/latest">
                  <FontAwesomeIcon icon={faDownload} /> Download JATOS
                </a>
                <span>Free and open source</span>
              </div>
            </div>
            <a className={styles.preview} href="/img/jatos-study-preview.png">
              <img src="/img/jatos-study-preview.png" width="1785" height="852"
                alt="Enlarge the JATOS study page showing a visual attention experiment from consent to debriefing" />
            </a>
          </div>
        </header>
        <HomepageFeatures />
      </main>
    </Layout>
  );
}
