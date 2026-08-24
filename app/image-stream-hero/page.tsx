import { ImageStreamHero } from "@/components/ui/image-stream-hero";

/**
 * The upstream demo pointed at an R2 bucket that this project does not own.
 * These are Unsplash photos instead, addressed by their stable photo ids and
 * requested pre-cropped to roughly the card's aspect so the corridor is not
 * downloading full-resolution originals twelve times over.
 */
const shot = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=440&h=620&fit=crop&q=70&auto=format`;

const IMAGES = [
  { src: shot("1461896836934-ffe607ba8211"), alt: "Runner on an empty road at dusk" },
  { src: shot("1519681393784-d120267933ba"), alt: "Snow-covered mountains under a night sky" },
  { src: shot("1552674605-db6ffd4facb5"), alt: "Runners spread across an open road during a race" },
  { src: shot("1470071459604-3b5ec3a7fe05"), alt: "Mist drifting through a pine forest valley" },
  { src: shot("1541625602330-2277a4c46182"), alt: "Cyclist leaning into a bend on a road bike" },
  { src: shot("1500534314209-a25ddb2bd429"), alt: "Sunlit dunes meeting a pale sky" },
  { src: shot("1502904550040-7534597429ae"), alt: "Close-up of running shoes striking pavement" },
  { src: shot("1441974231531-c6227db76b6e"), alt: "Sunlight breaking through a dense forest canopy" },
  { src: shot("1465101162946-4377e57745c3"), alt: "Long exposure of light trails against architecture" },
  { src: shot("1493246507139-91e8fad9978e"), alt: "Still water reflecting a wide open sky" },
  { src: shot("1501785888041-af3ef285b470"), alt: "Coastal cliffs above a calm sea at golden hour" },
  { src: shot("1454372182658-c712e4c5a1db"), alt: "Aerial view of a winding mountain road" },
];

export default function Page() {
  return (
    // `w-full` is required, not cosmetic: the root layout's body is a flex
    // column, and `mx-auto` on a flex item makes it shrink-to-fit rather than
    // stretch. The corridor is absolutely positioned, so without an explicit
    // width this collapses to zero and every `cqw` resolves to 0.
    <main className="mx-auto w-full max-w-5xl px-6 py-16">
      <ImageStreamHero
        images={IMAGES}
        className="h-[560px] w-full rounded-lg border border-border bg-background"
      >
        <div className="relative z-10 flex h-full flex-col items-center justify-between py-12 text-center">
          <div className="px-6">
            <h1 className="text-balance text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
              Your work,
              <br />
              front and centre.
            </h1>
          </div>
          <p className="max-w-md text-balance px-6 text-sm text-muted-foreground">
            A hero that leads with the images instead of describing them. Swap in
            your own and the corridor rebuilds around them.
          </p>
        </div>
      </ImageStreamHero>
    </main>
  );
}
