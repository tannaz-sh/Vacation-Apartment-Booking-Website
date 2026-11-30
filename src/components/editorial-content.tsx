import Image from 'next/image';
import type { Page } from '@/payload-types';
import { publicImage } from '@/lib/content';

export function EditorialContent({ page, heading = true }: { page: Page; heading?: boolean }) {
  const image = publicImage(page.image);
  return <article className="editorial-content">
    {heading && <h1>{page.title}</h1>}
    {page.intro && <p className="lead preserve-lines">{page.intro}</p>}
    {image && <figure><Image src={image.url} alt={image.alt} width={1200} height={800} unoptimized className="content-image"/>{image.credit && <figcaption>{image.credit}</figcaption>}</figure>}
    {page.sections?.map((section, index) => <section key={section.id || index}>
      {section.heading && <h2>{section.heading}</h2>}<p className="preserve-lines">{section.body}</p>
    </section>)}
  </article>;
}
