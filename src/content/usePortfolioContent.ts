import { useCallback, useEffect, useState } from 'react';
import {
  fetchPortfolioContent,
  type PortfolioContentBundle,
} from './adapters/contentClient';
import { projects as staticProjects } from './index';
import { profile as staticProfile } from './profile';
import { timeline as staticTimeline } from './timeline';

const CONTENT_UPDATED_EVENT = 'codecap:content-updated';
let cachedBundle: PortfolioContentBundle | null = null;

export function notifyPortfolioContentUpdated(): void {
  cachedBundle = null;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CONTENT_UPDATED_EVENT));
  }
}

export function usePortfolioContent(): PortfolioContentBundle {
  const [bundle, setBundle] = useState<PortfolioContentBundle>(() => {
    if (cachedBundle) return cachedBundle;
    return {
      profile: staticProfile,
      projects: staticProjects,
      timeline: staticTimeline,
      source: 'static',
    };
  });

  const refresh = useCallback(() => {
    let active = true;
    void fetchPortfolioContent().then((next) => {
      cachedBundle = next;
      if (active) setBundle(next);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const cancelInitial = refresh();
    const onUpdated = () => {
      refresh();
    };
    window.addEventListener(CONTENT_UPDATED_EVENT, onUpdated);
    return () => {
      cancelInitial();
      window.removeEventListener(CONTENT_UPDATED_EVENT, onUpdated);
    };
  }, [refresh]);

  return bundle;
}
