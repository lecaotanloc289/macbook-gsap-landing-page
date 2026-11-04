import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useMediaQuery } from "react-responsive";
import { useEffect, useRef } from "react";
import useVideoInView from "../hooks/useVideoInView";
import useInView from "../hooks/useInView";

const Showcase = () => {
  const isTablet = useMediaQuery({ query: "(max-width: 1024px)" });
  const videoRef = useRef<HTMLVideoElement>(null);
  useVideoInView(videoRef);
  // Start buffering half a screen ahead. Showcase sits only ~2 screens below
  // the top, so a wider margin would fire on load and defer nothing; the file
  // is faststart-encoded, so playback starts after the first few hundred KB.
  const nearby = useInView(videoRef, "50% 0px");
  useEffect(() => {
    const video = videoRef.current;
    if (!nearby || !video || video.preload === "auto") return;
    video.preload = "auto";
    // Changing `preload` alone does not restart a fetch the browser already
    // parked, in every engine; load() re-runs resource selection. Skip it once
    // data exists so a playing video is never reset.
    if (video.readyState === 0) video.load();
  }, [nearby]);

  useGSAP(() => {
    if (!isTablet) {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: "#showcase",
          start: "top top",
          end: "bottom top",
          scrub: true,
          pin: true,
        },
      });
      timeline
        .to(".mask img", {
          //   transform: "scale(1.1)",
          scale: 1.13,
        })
        .to("#showcase .content", { opacity: 1, y: 0, ease: "power1.in" });
    }
  }, [isTablet]);
  return (
    <section id="showcase">
      <div className="media">
        {/* preload="none" and no autoPlay: the page's heaviest file (~9.4MB)
            starts downloading only when the section is close (see effect
            above); useVideoInView plays it once it is on screen. */}
        <video
          ref={videoRef}
          src="/videos/game.mp4"
          poster="/videos/game-poster.webp"
          preload="none"
          loop muted playsInline />
        <div className="mask">
          <img src="/mask-logo.svg" alt="Mask Image" className="" />
        </div>
      </div>
      <div className="content">
        <div className="wrapper">
          <div className="lg:max-w-md">
            <h2 className="">Rocket Chip</h2>
            <div className="space-y-5 mt-7 pe-10">
              <p className="">
                Introducing{" "}
                <span className="text-white">
                  M4, the next generation of Apple silicon
                </span>
                . M4 powers
              </p>
              <p>
                It drives Apple Intelligence on iPad Pro, so you can write,
                create, and accomplish more with ease. All in a design that’s
                unbelievably thin, light, and powerful.
              </p>
              <p>
                A brand-new display engine delivers breathtaking precision,
                color accuracy, and brightness. And a next-gen GPU with
                hardware-accelerated ray tracing brings console-level graphics
                to your fingertips.
              </p>
              <p className="text-primary">
                Learn more about Apple Intelligence
              </p>
            </div>
          </div>
          <div className="max-w-3xs space-y-14">
            <div className="space-y-2">
              <p>Up to</p>
              <h3>4x faster</h3>
              <p>pro rendering performance than M2</p>
            </div>
            <div className="space-y-2">
              <p>Up to</p>
              <h3>1.5x faster</h3>
              <p>CPU performance than M2</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Showcase;
