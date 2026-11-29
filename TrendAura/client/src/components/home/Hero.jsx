import "./hero.css";
import hero from "../../assets/images/hero.png";
import { FiArrowRight } from "react-icons/fi";

function Hero() {

  const handleShopNow = () => {
    const section = document.getElementById("collections");

    if (section) {
      section.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  return (
    <section className="hero">

      <div className="container hero-wrapper">

        {/* Left */}
        <div className="hero-content">

          <span className="hero-tag">
            NEW COLLECTION 2026
          </span>

          <h1>
            Welcome to
            <br />
            <span>TrendAura</span>
          </h1>

          <p>
            Discover premium fashion for
            men, women & kids with exclusive
            collections inspired by the latest
            global trends.
          </p>

          <div className="hero-buttons">

            <button
              className="btn btn-primary"
              onClick={handleShopNow}
            >
              Shop Now
              <FiArrowRight />
            </button>

          </div>

        </div>

        {/* Right */}
        <div className="hero-image">

          <img
            src={hero}
            alt="TrendAura Fashion"
          />

        </div>

      </div>

    </section>
  );
}

export default Hero;