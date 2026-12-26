import React, {useEffect, useRef, useState} from 'react';
import {useLocation} from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import styles from './Study-Catalog.module.css';

const BATCH_SIZE = 12;
const DESCRIPTION_LIMIT = 140;
const PALETTES = [
  ['#20143c', '#9d77ff', '#fc9bc5'],
  ['#06392c', '#8ee565', '#f7e467'],
  ['#732d13', '#ff9155', '#ffe1a0'],
  ['#132b56', '#55c9ff', '#d2f3ff'],
  ['#f5d8e6', '#ac245d', '#43213b'],
  ['#ffe9a8', '#db5624', '#163d37'],
  ['#c5eff0', '#007781', '#20385c'],
  ['#dbe1fa', '#4b4aa2', '#e6604e'],
];
const TILE_SHAPES = [
  null, styles.block, styles.disc, styles.triangle, styles.arc,
];

function thumbnailPattern(id) {
  // Seed the pattern with the catalog ID so edits to the title keep the same image.
  let seed = 2166136261;
  for (const character of id) {
    seed = Math.imul(seed ^ character.codePointAt(0), 16777619);
  }
  function next() {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return seed >>> 0;
  }
  const palette = PALETTES[next() % PALETTES.length];
  const tiles = Array.from({length: 24}, () => ({
    shape: TILE_SHAPES[next() % TILE_SHAPES.length],
    color: palette[1 + (next() % 2)],
    rotation: (next() % 4) * 90,
  }));
  return {background: palette[0], tiles};
}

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
  const {background, tiles} = thumbnailPattern(study.id);

  return (
    <div className={`${styles.thumbnail} ${styles.placeholder}`}
      style={{backgroundColor: background}} aria-hidden="true">
      <div className={styles.mosaic}>
        {tiles.map(({shape, color, rotation}, position) => (
          <div key={position} className={styles.tile}>
            {shape && <div className={shape}
              style={{backgroundColor: color, transform: `rotate(${rotation}deg)`}} />}
          </div>
        ))}
      </div>
      <span className={styles.monogram}>{initials || '◇'}</span>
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
  const [query, setQuery] = useState(() => new URLSearchParams(search).get('q') || '');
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
    <Layout title="Study Catalog" description="Import a study into JATOS or share your own through JATOS or GitHub.">
      <main className="container margin-vert--lg">
        <h1>Study Catalog</h1>
        <p>
          Find studies to reuse or share your own with other researchers. Publishing here lists your study for
          others to import.
        </p>
        <details className={styles.guide}>
          <summary>How to import a study in JATOS 4.0 or later</summary>
          <ol>
            <li>On the JATOS home page, select <strong>Browse Study Catalog</strong>. You can also open
              the <strong>+</strong> menu in the study sidebar and select <strong>Import from Study Catalog</strong>.</li>
            <li>Find a study and open <strong>Details</strong>. Check the source, license and JATOS version
              requirements. Only import studies you trust.</li>
            <li>Select <strong>Import as clone</strong>. Your JATOS server downloads the study archive or
              the selected Git revision and creates an independent copy.</li>
          </ol>
          <p>
            You can edit the copy without affecting the original. Even when the source is a Git repository,
            the clone has no Git connection and receives no automatic updates.
          </p>
        </details>
        <details className={styles.guide}>
          <summary>How to publish a study from JATOS 4.0 or later</summary>
          <ol>
            <li>Open a study you own and choose <strong>More → Publish in Study Catalog</strong>.</li>
            <li>Choose how others will import your study. Provide one public HTTPS URL.
              <ul>
                <li><strong>Git repository</strong> — Push the study files, including a <code>.jas</code> file
                  at the repository root. Enter the repository URL and preferably a release tag.</li>
                <li><strong>Study archive</strong> — Select <strong>Download study archive</strong>, upload
                  the file to a service such as Zenodo or OSF, and enter the direct download URL.</li>
              </ul>
            </li>
            <li>Review the listing, including the authors, description and license. Confirm you have permission
              to share the study and have removed participant data, credentials and other sensitive information.</li>
            <li>Select <strong>Continue to github.com</strong>. JATOS sends the listing details to GitHub
              to prefill the issue form. It does not upload files or submit the issue.</li>
          </ol>
        </details>
        <p className="margin-top--md">
          <strong>You can also publish without JATOS.</strong> Select <strong>Publish via GitHub</strong> below
          to fill out the issue form directly. Include a public Git repository URL or a direct link to a study archive.
          With either method, review and submit the public issue on GitHub. A catalog maintainer reviews it before publication.
        </p>
        <p>
          <a className="button button--primary margin-right--md margin-bottom--sm"
            href="https://github.com/JATOS/study-catalog/issues/new?template=submit-study.yml">
            Publish via GitHub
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
