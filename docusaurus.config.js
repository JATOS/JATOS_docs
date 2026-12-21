// @ts-check
// Note: type annotations allow type checking and IDEs autocompletion

const {icon} = require('@fortawesome/fontawesome-svg-core');
const {faGithub} = require('@fortawesome/free-brands-svg-icons/faGithub');

const lightCodeTheme = require('prism-react-renderer').themes.github;
const darkCodeTheme = require('prism-react-renderer').themes.dracula;

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'JATOS',
  tagline: 'Just Another Tool for Online Studies',
  url: 'https://www.jatos.org',
  baseUrl: '/',
  onBrokenLinks: 'warn',
  markdown: {hooks: {onBrokenMarkdownLinks: 'warn'}},
  favicon: 'img/favicon.ico',
  organizationName: 'JATOS', // Usually your GitHub org/user name.
  projectName: 'JATOS_docs', // Usually your repo name.
  trailingSlash: false,

  customFields: {
    studyCatalogFeedUrl: process.env.NODE_ENV === 'production'
      ? 'https://jatos.github.io/study-catalog/studies.json'
      : null,
  },

  presets: [
    [
      '@docusaurus/preset-classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          editUrl: 'https://github.com/JATOS/JATOS_docs/tree/main',
          routeBasePath: '/',
          showLastUpdateAuthor: true,
          showLastUpdateTime: true,
          lastVersion: '3.11.1',
          versions: {
            current: {
              label: 'next',
              path: 'next',
              banner: 'unreleased',
            },
            '3.11.1': {
              label: '3.11.x',
              path: '',
              banner: 'none',
            },
            '3.10.1': {
              label: '3.10.x',
              path: '3.10.x',
              banner: 'none',
            },
            '3.9.1': {
              label: '3.9.x',
              path: '3.9.x',
              banner: 'none',
            },
            '3.8.1': {
              label: '3.8.x',
              path: '3.8.x',
              banner: 'none',
            },
            '3.7.1': {
              label: '3.7.x',
              path: '3.7.x',
              banner: 'none',
            },
            '3.6.1': {
              label: '3.6.x and earlier',
              path: '3.6.x',
              banner: 'unmaintained',
            },
          },
        },
        blog: {
          showReadingTime: true,
          editUrl:
            'https://github.com/JATOS/JATOS_docs/tree/main/blog',
        },
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
        googleAnalytics: {
          trackingID: 'UA-57013276-1',
          anonymizeIP: true, // Should IPs be anonymized?
        },
        gtag: {
          trackingID: 'G-ZRKSKWW41X',
          anonymizeIP: true, // Should IPs be anonymized?
        },
      }),
    ],
  ],
  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      navbar: {
        title: 'JATOS',
        logo: {
          alt: 'JATOS Logo',
          src: 'img/jatos_logo_color.svg'
        },
        items: [
          {
            type: 'doc',
            docId: 'Overview/Whats-JATOS',
            position: 'left',
            label: 'Documentation',
          },
          {
            to: '/Study-Catalog',
            label: 'Study Catalog',
            position: 'left'
          },
          {
            label: 'Community',
            position: 'left',
            className: 'nav-community',
            items: [
              {label: 'Community forum', href: 'https://forum.cogsci.nl/categories/jatos'},
              {label: 'Papers citing JATOS', to: '/Papers-Citing-JATOS', activeBaseRegex: '/Papers-Citing-JATOS([.]html)?/?$'},
              {label: 'Report a bug', href: 'https://github.com/JATOS/JATOS/issues'},
              {label: 'Contact us', to: '/Contact-us', activeBaseRegex: '/Contact-us([.]html)?/?$'},
            ],
          },
          {
            to: '/Support-us',
            label: 'Support us',
            className: 'nav-support',
            position: 'right',
          },
          {
            href: 'https://github.com/JATOS/JATOS',
            html: icon(faGithub).html.join(''),
            'aria-label': 'JATOS on GitHub',
            title: 'JATOS on GitHub',
            className: 'nav-github',
            position: 'right',
          },
          {
            type: 'docsVersionDropdown',
            position: "right",
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {label: 'GitHub', href: 'https://github.com/JATOS/JATOS'},
          {label: 'Report a bug', href: 'https://github.com/JATOS/JATOS/issues'},
          {label: 'Contact', to: '/Contact-us'},
          {label: 'Support us', to: '/Support-us'},
        ],
        copyright: 'JATOS is free and open source under the <a href="https://www.apache.org/licenses/LICENSE-2.0">Apache License 2.0</a>.',
      },
      prism: {
        theme: lightCodeTheme,
        darkTheme: darkCodeTheme,
      },
    }),
  plugins: [
    [
      '@docusaurus/plugin-client-redirects',
      {
        fromExtensions: ['html', 'htm'],
        redirects: [
          {
            from: [
              '/Example-Group-Studies',
              '/Example-Group-Studies.html',
            ],
            to: '/Group-Studies-Overview',
          },
        ],
      },
    ],
  ],
};

module.exports = config;
