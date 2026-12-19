import type {Photo as PhotoData} from '~/lib/photos';

/** A photograph with its size set, so the page doesn't jump while it loads. */
export function Photo({
  photo,
  className,
  eager = false,
}: {
  photo: PhotoData;
  className?: string;
  eager?: boolean;
}) {
  return (
    <img
      className={className}
      src={photo.src}
      width={photo.width}
      height={photo.height}
      alt={photo.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : undefined}
    />
  );
}
