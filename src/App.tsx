import PixelBlast from "./PixelBlast";
import styles from "./App.module.css";

function App() {
  return (
    <div className={styles.hero}>
      <PixelBlast
        className={styles.ditherBackground}
        variant="diamond"
        pixelSize={6}
        color="#7EB8D4"
        patternScale={12}
        patternDensity={1.1}
        speed={0.8}
        edgeFade={0.15}
        centerFade={0.3}
        centerFadeSize={0.15}
      />

      <div className={styles.content}>
        <div className={styles.logoContainer}>
          <svg
            className={styles.logo}
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Atheon Logo"
          >
            {/* Outer Triangle */}
            <path
              d="M100 20 L180 180 H155 L100 70 L45 180 H20 L100 20Z"
              fill="#d4e5ed"
              opacity="0.9"
            />

            {/* Middle Triangle */}
            <path
              d="M100 75 L145 165 H125 L100 115 L75 165 H55 L100 75Z"
              fill="#d4e5ed"
              opacity="0.7"
            />

            {/* Inner Triangle */}
            <path
              d="M100 125 L115 155 H85 L100 125Z"
              fill="#d4e5ed"
              opacity="0.5"
            />
          </svg>
        </div>
        <h1 className={styles.title}>Atheon</h1>
      </div>
    </div>
  );
}

export default App;
