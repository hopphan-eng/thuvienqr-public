import { useEffect } from 'react';

interface PageMetaOptions {
  title: string;
  description?: string;
}

const SITE_SUFFIX = 'Hệ sinh thái phần mềm giáo dục – Phan Hợp';

export function usePageMeta({ title, description }: PageMetaOptions) {
  useEffect(() => {
    document.title = title.includes('Phan Hợp') ? title : `${title} | ${SITE_SUFFIX}`;

    if (description) {
      let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.content = description;
    }
  }, [title, description]);
}
