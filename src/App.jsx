import './App.css'

const APP_VERSION = import.meta.env.VITE_APP_VERSION || 'v1.0.0-local'

function App() {
  return (
    <div className="container">
      <header className="hero">
        <h1>Nombre de Tu Empresa</h1>
        <p className="tagline">
          Propuesta de valor de tu empresa definida en la Evaluación 1.
        </p>
      </header>

      <main>
        <section aria-labelledby="servicios-titulo">
          <h2 id="servicios-titulo">Nuestros Servicios</h2>
          <ul>
            <li>Servicio 1: Descripción breve.</li>
            <li>Servicio 2: Descripción breve.</li>
            <li>Servicio 3: Descripción breve.</li>
          </ul>
        </section>

        <section aria-labelledby="contacto-titulo">
          <h2 id="contacto-titulo">Contacto</h2>
          <p>Correo: contacto@tuempresa.cl</p>
          <p>Ubicación: Santiago, Chile</p>
        </section>
      </main>

      <footer className="footer">
        <p>Versión desplegada: <strong>{APP_VERSION}</strong></p>
      </footer>
    </div>
  )
}

export default App