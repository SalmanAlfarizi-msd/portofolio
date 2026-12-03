import { headers } from "next/headers";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Portfolio } from "@/components/sections/Portfolio";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/Footer";
import { TechMarquee } from "@/components/ui/TechMarquee";
import { listComments } from "@/lib/comments";

export default async function Home() {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const comments = await listComments();

  return (
    <>
      <main>
        <Hero />
        <TechMarquee />
        <About />
        <Portfolio />
        <Contact nonce={nonce} initialComments={comments} />
      </main>
      <Footer />
    </>
  );
}
