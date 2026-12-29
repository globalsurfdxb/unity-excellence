import Hero from "./sections/Hero";
import About from "./sections/About";
import Highlights from "./sections/Highlights";
import Services from "./sections/Services";
import Excellence from "./sections/Excellence";
import Testimonials from "./sections/Testimonials";
import Survey from "./sections/Survey";
import News from "./sections/News";
import { heroData, aboutData, highlightsData, servicesData, excellenceData, testimonialsData, surveyData, newsData } from "./data";

const Index = () => {
  return (
    <>
      <Hero data={heroData} />
      <About data={aboutData} />
      <Highlights data={highlightsData} />
      <Services data={servicesData} />
      <Excellence data={excellenceData} />
      <Testimonials data={testimonialsData} />
      <Survey data={surveyData} />
      <News data={newsData} />
    </>
  );
};

export default Index;
