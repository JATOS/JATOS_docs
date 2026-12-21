import React, {useEffect, useRef, useState} from 'react';
import {useLocation} from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import styles from './Study-Catalog.module.css';

const BATCH_SIZE = 12;
const DESCRIPTION_LIMIT = 140;
const PALETTES = [
  ['#24306e', '#e16c50', '#f7be63'],
  ['#165750', '#56b5aa', '#f0d477'],
  ['#672950', '#df6483', '#f4a478'],
  ['#2b477a', '#728be8', '#9ed3f0'],
  ['#583761', '#aa72c7', '#e7a5bd'],
  ['#264d39', '#78a956', '#ead38b'],
  ['#6b3926', '#d07138', '#ecc16b'],
  ['#234f65', '#50aebd', '#a8d7a2'],
];

function StudyDescription({study}) {
  const [expanded, setExpanded] = useState(false);
  const description = study.description;
  if (!description) return null;
  if (description.length <= DESCRIPTION_LIMIT) return <p>{description}</p>;

  const excerpt = description.slice(0, DESCRIPTION_LIMIT);
  const lastSpace = excerpt.lastIndexOf(' ');
  const shortened = lastSpace > DESCRIPTION_LIMIT * 0.75
    ? excerpt.slice(0, lastSpace)
    : excerpt;
  const descriptionId = `${study.id}-description`;

  return (
    <div className={styles.description}>
      <p id={descriptionId}>{expanded ? description : shortened + '…'}</p>
      <button type="button" className={styles.descriptionToggle}
        aria-controls={descriptionId} aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}>
        {expanded ? 'Less' : 'More'}
      </button>
    </div>
  );
}

function StudyThumbnail({study}) {
  const [failedUrl, setFailedUrl] = useState(null);
  const screenshot = study.screenshot;
  if (screenshot && screenshot.url !== failedUrl) {
    return (
      <img className={styles.thumbnail} loading="lazy"
        src={screenshot.url} alt={study.title}
        onError={() => setFailedUrl(screenshot.url)} />
    );
  }

  const words = study.title.match(/[\p{L}\p{N}]+/gu) ?? [];
  const initials = words.slice(0, 3).map(word => Array.from(word)[0]).join('').toUpperCase();
  const hash = Array.from(study.title).reduce(
    (value, character) => Math.imul(value ^ character.codePointAt(0), 16777619) >>> 0,
    2166136261,
  );
  const [base, accent, highlight] = PALETTES[(hash >>> 20) % PALETTES.length];
  const pattern = [styles.arcs, styles.stripes, styles.tiles][(hash >>> 8) % 3];

  return (
    <div className={`${styles.thumbnail} ${styles.placeholder} ${pattern}`}
      style={{'--tile-base': base, '--tile-accent': accent, '--tile-highlight': highlight}}
      aria-hidden="true">
      <span>{initials || '◇'}</span>
    </div>
  );
}

function StudyActions({distribution}) {
  const [status, setStatus] = useState('');
  if (distribution.type === 'archive') {
    return <a className="button button--primary" href={distribution.url}>Download</a>;
  }

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(distribution.url);
      setStatus('Git URL copied.');
    } catch {
      setStatus('Copy the repository link above manually.');
    }
  }

  return (
    <>
      <button type="button" className="button button--primary" onClick={copyUrl}>
        Copy Git URL
      </button>
      <small role="status">{status}</small>
    </>
  );
}

function CatalogLink({url}) {
  return (
    <a className={styles.catalogLink} href={url} title={url}>
      {url.replace(/^https:\/\/(?:www\.)?/i, '')}
    </a>
  );
}

export default function StudyCatalog() {
  const {siteConfig} = useDocusaurusContext();
  const localFeed = useBaseUrl('/study-catalog/studies.json');
  const feedUrl = siteConfig.customFields?.studyCatalogFeedUrl || localFeed;
  const {search} = useLocation();
  const [query, setQuery] = useState('');
  const [badgeFilter, setBadgeFilter] = useState(
    () => new URLSearchParams(search).get('examples') === '1' ? 'example' : '',
  );
  const [studies, setStudies] = useState(null);
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const searchInput = useRef(null);
  const firstNewStudy = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    searchInput.current?.focus({preventScroll: true});
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch(feedUrl, {signal: controller.signal})
      .then(response => {
        if (!response.ok) throw new Error('Catalog feed request failed');
        return response.json();
      })
      .then(feed => {
        if (feed.schemaVersion !== 2 || !Array.isArray(feed.studies) ||
          !feed.studies.every(({distribution}) =>
            ['archive', 'git'].includes(distribution?.type) && distribution.url?.startsWith('https://'))) {
          throw new Error('Unsupported catalog feed');
        }
        setStudies(feed.studies);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [feedUrl]);

  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = studies?.filter(study => {
    if (badgeFilter && !study.badges.includes(badgeFilter)) return false;
    const searchable = [
      study.title,
      study.description,
      ...study.tags,
      ...(study.authors ?? []).map(author => author.name),
    ].join(' ').toLowerCase();
    return terms.every(term => searchable.includes(term));
  });

  const visibleStudies = matches?.slice(0, visibleCount);

  function changeBadgeFilter(event) {
    setBadgeFilter(event.target.checked ? event.target.value : '');
    setVisibleCount(BATCH_SIZE);
  }

  function showMoreStudies() {
    firstNewStudy.current = matches[visibleCount].id;
    setVisibleCount(count => count + BATCH_SIZE);
  }

  return (
    <Layout title="Study Catalog" description="Find reusable JATOS studies to download or clone from Git.">
      <main className="container margin-vert--lg">
        <h1>Study Catalog</h1>
        <p>
          <a className="button button--primary margin-right--md margin-bottom--sm"
            href="https://github.com/JATOS/study-catalog/issues/new?template=submit-study.yml">
            Publish a study
          </a>
          <a className="button button--secondary margin-bottom--sm"
            href="https://github.com/JATOS/study-catalog/issues/new?template=change-study.yml">
            Edit or remove a study
          </a>
        </p>
        <div className={styles.searchBar} role="search" aria-label="Study catalog">
          <label className={styles.searchBox}>
            <span className={styles.searchIcon} aria-hidden="true" />
            <input ref={searchInput} type="search" aria-label="Search studies"
              value={query} onChange={event => {
                setQuery(event.target.value);
                setVisibleCount(BATCH_SIZE);
              }} />
          </label>
          <label className={styles.badgeFilter}>
            <input type="checkbox" value="example" checked={badgeFilter === 'example'}
              onChange={changeBadgeFilter} />
            Examples only
          </label>
          <label className={styles.badgeFilter}>
            <input type="checkbox" value="community" checked={badgeFilter === 'community'}
              onChange={changeBadgeFilter} />
            Community only
          </label>
        </div>
        {failed && <p role="alert">The study catalog could not be loaded.</p>}
        {!failed && !matches && <p role="status">Loading studies…</p>}
        {matches && (
          <p role="status">
            {matches.length > 0
              ? `Showing ${visibleStudies.length} of ${matches.length} studies`
              : 'No studies match your search.'}
          </p>
        )}
        <div className={styles.grid}>
          {visibleStudies?.map(study => (
            <article key={study.id} id={study.id} tabIndex={-1}
              className={`card ${styles.card}`}
              ref={node => {
                if (node && firstNewStudy.current === study.id) {
                  firstNewStudy.current = null;
                  node.focus({preventScroll: true});
                }
              }}>
              <StudyThumbnail study={study} />
              <div className="card__body">
                <h2 className={styles.title}>{study.title}{' '}
                  {study.badges.includes('example') && <span className={`badge ${styles.exampleBadge}`}>Example</span>}
                  {study.badges.includes('community') && <span className={`badge ${styles.communityBadge}`}>Community</span>}
                </h2>
                <StudyDescription study={study} />
                {study.tags.length > 0 && (
                  <ul className={styles.tags} aria-label="Tags">
                    {study.tags.map(tag => <li key={tag}>{tag}</li>)}
                  </ul>
                )}
              </div>
              {(study.authors?.length > 0 || study.license || study.studyVersion || study.minJatosVersion ||
                study.testedWithJatosVersions?.length > 0 || study.distribution.type === 'git' ||
                study.sourceUrl || study.publicationUrl || study.archiveUrl) && (
                <dl className={`card__body ${styles.metadata}`}>
                  {study.authors?.length > 0 && <div>
                    <dt>{study.authors.length === 1 ? 'Author' : 'Authors'}</dt>
                    <dd>{study.authors.map(author => author.name).join(', ')}</dd>
                  </div>}
                  {study.license && <div>
                    <dt>License</dt><dd>{study.license.url
                      ? <a href={study.license.url}>{study.license.name}</a>
                      : study.license.name}</dd>
                  </div>}
                  {study.studyVersion && <div>
                    <dt>Study version</dt><dd>{study.studyVersion}</dd>
                  </div>}
                  {study.minJatosVersion && <div>
                    <dt>Minimum JATOS version</dt><dd>{study.minJatosVersion}</dd>
                  </div>}
                  {study.testedWithJatosVersions?.length > 0 && <div>
                    <dt>Tested with JATOS</dt>
                    <dd className={styles.testedVersions}>
                      {study.testedWithJatosVersions.map(version =>
                        <span className="badge badge--secondary" key={version}>{version}</span>)}
                    </dd>
                  </div>}
                  {study.distribution.type === 'git' && <>
                    <div>
                      <dt>Git repository</dt><dd><CatalogLink url={study.distribution.url} /></dd>
                    </div>
                    <div>
                      <dt>Branch or tag</dt><dd>{study.distribution.ref || 'Default branch'}</dd>
                    </div>
                  </>}
                  {study.sourceUrl && <div>
                    <dt>Source</dt><dd><CatalogLink url={study.sourceUrl} /></dd>
                  </div>}
                  {study.publicationUrl && <div>
                    <dt>Publication</dt><dd><CatalogLink url={study.publicationUrl} /></dd>
                  </div>}
                  {study.archiveUrl && <div>
                    <dt>Archive</dt><dd><CatalogLink url={study.archiveUrl} /></dd>
                  </div>}
                </dl>
              )}
              <div className={`card__footer ${styles.actions}`}>
                <StudyActions key={study.distribution.url} distribution={study.distribution} />
              </div>
            </article>
          ))}
        </div>
        {matches && visibleCount < matches.length && (
          <div className={styles.showMore}>
            <button type="button" className="button button--secondary"
              onClick={showMoreStudies}>Show more studies</button>
          </div>
        )}
      </main>
    </Layout>
  );
}
