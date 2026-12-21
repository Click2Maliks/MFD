import { Routes } from '@angular/router';

/**
 * Lazy-loaded, route-level code-split pages.
 * Every page is a standalone component; adding a page never grows the initial bundle.
 */
export const routes: Routes = [
  {
    path: '',
    title: 'ABC FinServe | Mutual Funds Made Simple',
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'funds',
    title: 'Explore Funds | ABC FinServe',
    loadComponent: () => import('./pages/funds/funds.component').then((m) => m.FundsComponent),
  },
  {
    path: 'funds/:code',
    title: 'Fund Details | ABC FinServe',
    loadComponent: () =>
      import('./pages/fund-detail/fund-detail.component').then((m) => m.FundDetailComponent),
  },
  {
    path: 'tools',
    title: 'Calculators | ABC FinServe',
    loadComponent: () => import('./pages/tools/tools.component').then((m) => m.ToolsComponent),
  },
  {
    path: 'tools/:slug',
    title: 'Calculator | ABC FinServe',
    loadComponent: () => import('./pages/tools/tools.component').then((m) => m.ToolsComponent),
  },
  {
    path: 'about',
    title: 'About Us | ABC FinServe',
    loadComponent: () => import('./pages/about/about.component').then((m) => m.AboutComponent),
  },
  {
    path: 'contact',
    title: 'Contact Us | ABC FinServe',
    loadComponent: () => import('./pages/contact/contact.component').then((m) => m.ContactComponent),
  },
  {
    path: 'disclosures',
    title: 'Disclosures | ABC FinServe',
    loadComponent: () =>
      import('./pages/disclosure/disclosure.component').then((m) => m.DisclosureComponent),
  },
  {
    path: 'signin',
    title: 'Sign In | ABC FinServe',
    loadComponent: () => import('./pages/signin/signin.component').then((m) => m.SigninComponent),
  },
  { path: '**', redirectTo: '' },
];
