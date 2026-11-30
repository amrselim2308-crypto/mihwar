import './suite.css';
import App from './App';

/**
 * Drop-in route entry components designed for direct integration inside
 * `amrselim2308-crypto/mihwar` (`client/src/App.tsx` using `wouter`).
 * Compatible with both `<Route path="..." component={...} />` and `{() => <... />}`.
 */
export function BooksSuitePage(_props?: Record<string, unknown>) {
  return <App initialMode="literary" />;
}

export function Book7AgriPage(_props?: Record<string, unknown>) {
  return <App initialMode="literary" initialBookId="book7" />;
}

export function EngineeringSuitePage(_props?: Record<string, unknown>) {
  return <App initialMode="engineering" />;
}

export function AcademySuitePage(_props?: Record<string, unknown>) {
  return <App initialMode="academy" initialAcademyTab="courses" />;
}

export function B2BEnterprisePage(_props?: Record<string, unknown>) {
  return <App initialMode="academy" initialAcademyTab="b2b" />;
}

export function CareerPathsPage(_props?: Record<string, unknown>) {
  return <App initialMode="academy" initialAcademyTab="careers" />;
}

export function ThanawiyaSuitePage(_props?: Record<string, unknown>) {
  return <App initialMode="thanawiya" />;
}

export function MarketplaceSuitePage(_props?: Record<string, unknown>) {
  return <App initialMode="marketplace" />;
}

export function MethodologyPage(_props?: Record<string, unknown>) {
  return <App initialMode="academy" initialAcademyTab="methodology" />;
}

export const MIHWAR_SUITE_ROUTES = {
  books: '/books-suite',
  thanawiya: '/thanawiya',
  marketplace: '/marketplace',
  agricultureBook: '/books-suite/agriculture',
  engineering: '/engineering-hub',
  academy: '/academy',
  b2b: '/academy/b2b',
  careers: '/academy/careers',
  methodology: '/academy/methodology',
} as const;
