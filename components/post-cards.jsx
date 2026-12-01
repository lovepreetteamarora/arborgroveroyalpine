import Image from 'next/image';
import { Arrow } from './site';

export function PostCards({ posts, heading: Heading = 'h3' }) {
  return (
    <div className="post-grid">
      {posts.map(post => (
        <article className="post-card" key={post.slug}>
          <div className={'post-image ' + (post.category === 'Neighbourhood' ? 'post-map' : '')}>
            <Image src={post.image} alt={post.alt} fill sizes="(max-width: 720px) 100vw, (max-width: 950px) 45vw, 360px" />
          </div>
          <div className="post-copy">
            <p className="eyebrow">{post.category}</p>
            <Heading><a href={'/blog/' + post.slug}>{post.title}</a></Heading>
            <p>{post.description}</p>
            <a className="text-link" href={'/blog/' + post.slug} aria-label={'Read guide: ' + post.title}>Read guide <Arrow diagonal={false} /></a>
          </div>
        </article>
      ))}
    </div>
  );
}
