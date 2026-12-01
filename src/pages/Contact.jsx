import { useState } from 'react'

function Contact() {
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
    event.currentTarget.reset()
  }

  return (
    <main className="page-shell about-page">
      <section className="page-heading">
        <div>
          <p className="eyebrow">CONTACT</p>
          <h1>We’d love to hear from you.</h1>
          <p className="page-subtitle">
            Have a question or suggestion about Weatherly? Get in touch.
          </p>
        </div>
      </section>

      <section className="about-card contact-card">
        <div className="about-symbol" aria-hidden="true">
          ✉
        </div>
        <div>
          <h2>Send us a message</h2>
          <form className="contact-form" onSubmit={handleSubmit}>
            <label htmlFor="contact-name">Name</label>
            <input id="contact-name" name="name" type="text" autoComplete="name" required />

            <label htmlFor="contact-email">Email</label>
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              required
            />

            <label htmlFor="contact-message">Message</label>
            <textarea id="contact-message" name="message" rows="5" required />

            <button className="primary-link contact-submit" type="submit">
              Send message
            </button>
            {submitted && (
              <p className="form-status" role="status">
                Your form is valid. This demo does not send messages to a server.
              </p>
            )}
          </form>
        </div>
      </section>
    </main>
  )
}

export default Contact
