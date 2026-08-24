import BrokenByDesign from "@/components/ui/broken-by-design";

export default function Page() {
  return (
    <>
      {/*
        The component's CSS asks for Space Grotesk by literal family name, so
        it has to be loaded under that name — next/font would register it under
        a generated one and never match. React hoists this into <head>.
      */}
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@700&display=swap"
      />
      <BrokenByDesign height="100dvh" />
    </>
  );
}
