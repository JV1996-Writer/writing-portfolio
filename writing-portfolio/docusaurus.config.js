// @ts-check
import {themes as prismThemes} from 'prism-react-renderer';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Docs Portfolio',
  tagline: 'Senior Technical Writer | Documentation Engineer',
  favicon: 'img/logo-jv.png',

  future: {
    v4: true,
  },

  url: 'https://JV1996-Writer.github.io',
  baseUrl: '/writing-portfolio/',
  organizationName: 'JV1996-Writer',
  projectName: 'writing-portfolio',
  deploymentBranch: 'gh-pages',
  trailingSlash: false,

  onBrokenLinks: 'warn',
  onBrokenMarkdownLinks: 'warn',

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

presets: [
  [
    'classic',
    ({
      docs: {
        sidebarPath: './sidebars.js',
        editUrl: 'https://github.com/JV1996-Writer/writing-portfolio/tree/main/',
        lastVersion: 'current',
        versions: {
          current: {
            label: 'Latest',
            badge: false,
          },
          '2.0': {
            label: '2.0',
          },
          '1.0': {
            label: '1.0',
          },
        },
      },
      blog: {
        showReadingTime: true,
        feedOptions: {
          type: ['rss', 'atom'],
          xslt: true,
        },
        editUrl: 'https://github.com/JV1996-Writer/writing-portfolio/tree/main/',
        onInlineTags: 'warn',
        onInlineAuthors: 'warn',
        onUntruncatedBlogPosts: 'warn',
      },
      theme: {
        customCss: './src/css/custom.css',
      },
    }),
  ],

  // Redoc 
  [
    'redocusaurus',
    {
      specs: [
        {
          id: 'shopflow-redoc',
          spec: 'static/shopflow.yaml',
          route: '/api-reference',
        },
      ],
      theme: {
        primaryColor: '#2E86AB',
        options: {
          hideDownloadButton: false,
          disableSearch: false,
          expandResponses: '200,201',
        },
      },
    },
  ],
],


  themes: ['@docusaurus/theme-mermaid'],

  markdown: {
    mermaid: true,
  },

  plugins: [
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'release-notes',
        path: 'release-notes',
        routeBasePath: 'release-notes',
        sidebarPath: './sidebars-release-notes.js',
      },
    ],
    [
      '@scalar/docusaurus',
      {
        route: '/api',
        showNavLink: false,
        configuration: {
          spec: {
            url: '/writing-portfolio/shopflow.yaml',
          },
          theme: 'deepSpace',
          hideModels: false,
        },
      },
    ],
  ],

  themeConfig:
    ({
      image: 'img/docusaurus-social-card.jpg',
      metadata: [
          {
            name: 'description',
            content: 'Jagadisha V — Senior Technical Writer and Documentation Engineer. Portfolio featuring OpenAPI 3.0, Docusaurus, Vale linting, CI/CD, and Developer Experience expertise.'
          },
          {
            name: 'keywords',
            content: 'technical writer, documentation engineer, OpenAPI, Docusaurus, API documentation, Developer Experience, Vale linting, GEO'
          },
          {
            name: 'author',
            content: 'Jagadisha V'
          },
          {property: 'og:type', content: 'website'},
          {
            property: 'og:description',
            content: 'Senior Technical Writer & Documentation Engineer portfolio — OpenAPI, Docusaurus, DX audits, Vale CI/CD.'
          },
        ],
      colorMode: {
        respectPrefersColorScheme: true,
      },
      navbar: {
        title: 'JV Portfolio',
        logo:{
          alt:'JV Portfoli Logo',
          src: 'img/logo-jv.png'
        },
        style: 'dark',
        items: [
        /* ── Left nav ── */
        {
          type: 'dropdown',
          label: 'Docs',
          position: 'left',
          items: [
            {
              label: 'ShopFlow API Guides',
              to: '/docs/shopflow-guides/whats-new',
            },
            {
              label: 'Stale Step Finder',
              to: '/docs/stale-step-finder/intro',
            },
          ],
        },
        {
          type: 'dropdown',
          label: 'API',
          position: 'left',
          items: [
            {
              label: 'ShopFlow API (Scalar)',
              to: '/api',
            },
            {
              label: 'ShopFlow API (Redoc)',
              to: '/api-reference',
            },
          ],
        },
        {
          to: '/blog',
          label: 'Blog',
          position: 'left',
        },
        {
          to: '/release-notes',
          label: 'Release Notes',
          position: 'left',
        },
        /* ── Right nav ── */
        {
          type: 'html',
          position: 'right',
          value: '<a href="/writing-portfolio/tools/video-doc-checker.html" class="navbar-try-btn">Try Stale Step Finder →</a>',
        },
        {
          type: 'dropdown',
          label: 'Contact',
          position: 'right',
          className: 'contact-dropdown',
          items: [
            {
              label: '✉ Email',
              href: 'mailto:jagadishv333@gmail.com',
            },
            {
              label: 'in LinkedIn',
              href: 'https://www.linkedin.com/in/jagadisha-v-8b1848166',
            },
            {
              label: '⌥ GitHub',
              href: 'https://github.com/JV1996-Writer',
            },
          ],
        },
      ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Portfolio',
            items: [
              {
                label: 'ShopFlow API (Scalar)',
                to: '/api',
              },
              {
                label: 'ShopFlow API (Redoc)',
                to: '/api-reference',
              },
              {
                label: 'Stale Step Finder',
                href: '/writing-portfolio/tools/video-doc-checker.html',
              },
              {
                label: 'Release Notes',
                to: '/release-notes',
              },
            ],
          },
          {
            title: 'Blog',
            items: [
              {
                label: 'DX Audit',
                to: '/blog/dx-audit',
              },
              {
                label: 'GEO Guide',
                to: '/blog/geo-guide',
              },
            ],
          },
          {
            title: 'Connect',
            items: [
              {
                label: 'GitHub',
                href: 'https://github.com/JV1996-Writer',
              },
              {
                label: 'LinkedIn',
                href: 'https://www.linkedin.com/in/jagadisha-v-8b1848166',
              },
              {
                label: 'Email',
                href: 'mailto:jagadishv333@gmail.com',
              },
            ],
          },
        ],
        copyright: `Copyright © ${new Date().getFullYear()} Jagadisha V. Built with Docusaurus.`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
        additionalLanguages: ['bash', 'json', 'yaml'],
      },
    }),
};

export default config;