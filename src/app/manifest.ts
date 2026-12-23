import type { MetadataRoute } from 'next';

// Without a scope, an iPhone treats only the page that was added to the home
// screen as the app, and opens every other page with browser controls.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Thread Stash',
    short_name: 'Thread Stash',
    description: 'Your embroidery floss, projects and patterns in one place',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    // $page-bg in custom.scss
    background_color: '#fafafb',
    theme_color: '#fafafb',
    icons: [{ src: '/icon.png', sizes: '512x512', type: 'image/png' }],
  };
}
