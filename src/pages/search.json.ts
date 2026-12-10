import { pages } from '../lib/navigation';
export const GET = () =>
  Response.json(
    pages.flatMap(({ title, href, group, description, doc }) => {
      const headings = doc.getHeadings().filter((h) => h.depth === 2);
      return doc
        .rawContent()
        .split(/^## /m)
        .map((part, index) => {
          const h = headings[index - 1];
          return {
            title,
            group,
            href: h ? href + '#' + h.slug : href,
            section: h?.text || '',
            text: (index ? part.slice(part.indexOf('\n')) : description + ' ' + part)
              .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
              .replace(/[`*|>#]/g, '')
              .replace(/\s+/g, ' ')
              .trim(),
          };
        });
    }),
  );
