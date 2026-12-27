import ErrorBoundary from './components/ErrorBoundary';
import LiquidFilters from './components/LiquidFilters';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Timeline from './components/Timeline';
import Contact from './components/Contact';
import Footer from './components/Footer';
import { useTheme } from './hooks/useTheme';
import { navigationData } from './data';

/**
 * Section registry. `navigation.json` names the component, this map resolves it.
 * Adding a section means one entry here plus one entry in navigation.json;
 * order, numbering, nav links, and footer links all follow from the JSON.
 */
const SECTION_COMPONENTS = { Hero, Projects, Skills, Timeline, Contact };

function App() {
  const [theme, toggleTheme] = useTheme();

  return (
    <ErrorBoundary>
      <LiquidFilters />
      <div className="app-wrapper">
        <Navbar theme={theme} toggleTheme={toggleTheme} />
        <main id="main-content" className="container">
          {navigationData.sections.map((section, index) => {
            const Section = SECTION_COMPONENTS[section.component];
            if (!Section) return null;
            return <Section key={section.id} id={section.id} index={index} />;
          })}
        </main>
        <Footer />
      </div>
    </ErrorBoundary>
  );
}

export default App;
