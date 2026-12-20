import { useEffect } from "react";
import { useLocation } from "react-router";

import Hero from "../components/landing/Hero";
import Features from "../components/landing/Features";
import ProductPreview from "../components/landing/ProductPreview";
import HowItWorks from "../components/landing/HowItWorks";
import CallToAction from "../components/landing/CallToAction";

export default function Home() {
  const { hash, key } = useLocation();

  const isAuthenticated = Boolean(
    sessionStorage.getItem("token")
  );

  const plannerPath = isAuthenticated
    ? "/dashboard"
    : "/register";

  // Support navbar links to homepage sections.
  useEffect(() => {
    if (
      hash === "#features" ||
      hash === "#how-it-works"
    ) {
      const section = document.getElementById(
        hash.slice(1)
      );

      section?.scrollIntoView({
        block: "start",
      });

      return;
    }

    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [hash, key]);

  return (
    <main>

      <Hero plannerPath={plannerPath} />

      <Features />

      <ProductPreview plannerPath={plannerPath} />

      <HowItWorks />

      <CallToAction plannerPath={plannerPath} />

    </main>
  );
}