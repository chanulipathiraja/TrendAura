import Hero from "../../components/home/Hero";
import Women from "../customer/Women";
import Men from "../customer/Men";
import Kids from "../customer/Kids";
import Beauty from "../customer/Beauty";
import Accessories from "../customer/Accessories";

function Home() {
  return (
    <div className="home-page">

      {/* Hero */}
      <Hero />

      {/* All Collections */}
      <section id="collections" className="home-collections">

        

        {/* Women */}
        <section id="women-section">
          <Women />
        </section>

        {/* Men */}
        <section id="men-section">
          <Men />
        </section>

        {/* Kids */}
        <section id="kids-section">
          <Kids />
        </section>

        {/* Beauty */}
        <section id="beauty-section">
          <Beauty />
        </section>

        {/* Accessories */}
        <section id="accessories-section">
          <Accessories />
        </section>

      </section>

    </div>
  );
}

export default Home;