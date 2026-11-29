import Background from "./components/Background";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import PracticePreview from "./components/PracticePreview";
import GoalPreview from "./components/GoalPreview";
import DiscordUpdates from "./components/DiscordUpdates";
import AutoSwitchSection from "./components/AutoSwitchSection";
import Fixes from "./components/Fixes";
import Install from "./components/Install";
import SourceSection from "./components/SourceSection";
import Footer from "./components/Footer";
import { SpikeDivider } from "./components/ui";

export default function App() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <Background />
      <Nav />
      <main className="relative">
        <Hero />
        <div className="text-night-700">
          <SpikeDivider />
        </div>
        <div className="bg-night-850/40">
          <PracticePreview />
        </div>
        <GoalPreview />
        <div className="bg-night-850/40">
          <Fixes />
        </div>
        <DiscordUpdates />
        <div className="bg-night-850/40">
          <AutoSwitchSection />
        </div>
        <div className="text-night-700">
          <SpikeDivider flip />
        </div>
        <Install />
        <div className="bg-night-850/40">
          <SourceSection />
        </div>
      </main>
      <Footer />
    </div>
  );
}
