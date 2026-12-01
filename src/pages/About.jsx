function About() {
  return (
    <main className="page-shell about-page">
      <section className="page-heading">
        <div>
          <p className="eyebrow">ABOUT WEATHERLY</p>
          <h1>Weather, without the noise.</h1>
          <p className="page-subtitle">
            The details you need to step into your day feeling a little more prepared.
          </p>
        </div>
      </section>

      <section className="about-card">
        <div className="about-symbol" aria-hidden="true">
          ☼
        </div>
        <div>
          <h2>A forecast for wherever you are.</h2>
          <p>
            Weatherly brings current conditions for cities around the world into one calm,
            simple view. Choose a city to see its temperature, humidity, wind, and
            precipitation at a glance.
          </p>
          <h3>Technology</h3>
          <ul className="tech-list">
            <li>React and JavaScript for the interface and application logic.</li>
            <li>React Router for client-side page navigation.</li>
            <li>Open-Meteo for live weather data.</li>
            <li>CSS for responsive styling.</li>
            <li>Browser local storage for saved temperature and theme preferences.</li>
          </ul>
          <p>
            Weather information is provided by{' '}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
              Open-Meteo
            </a>
            . Temperature unit preferences are saved in your browser, so your choice is ready
            the next time you visit.
          </p>
        </div>
      </section>
    </main>
  )
}

export default About
