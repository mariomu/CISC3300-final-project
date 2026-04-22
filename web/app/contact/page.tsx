import type { Metadata } from 'next';
import { ContactForm } from '@/components/ContactForm';

export const metadata: Metadata = {
  title: 'Contact - Commission Request',
};

export default function ContactPage() {
  return (
    <div className="container mt-4">
      <div className="row">
        <div className="col-md-4 mb-4">
          <div className="card">
            <div className="card-body">
              <h2 className="card-title">Contact Information</h2>
              <div className="mb-3">
                <p>
                  <strong>Email:</strong>{' '}
                  <a href="mailto:maia.munich@gmail.com">maia.munich@gmail.com</a>
                </p>
                <p>
                  <strong>Phone:</strong>{' '}
                  <a href="tel:+16265314121">(626)531-4121</a>
                </p>
                <p>
                  <strong>Location:</strong> Pasadena, CA
                </p>
              </div>
              <div style={{ marginTop: 20, borderRadius: 8, overflow: 'hidden' }}>
                <iframe
                  title="Pasadena map"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d26432.248271425876!2d-118.14430199999999!3d34.1476527!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80c2c2dc38330b51%3A0x52b41161ad18f4a!2sPasadena%2C%20CA!5e0!3m2!1sen!2sus!4v1710880000000!5m2!1sen!2sus"
                  width="100%"
                  height={200}
                  style={{ border: 0 }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-8">
          <div className="card">
            <div className="card-body">
              <h2 className="card-title">Commission Request</h2>
              <p>
                Interested in a custom piece? Fill out the form below and I&apos;ll get back to
                you as soon as possible!
              </p>
              <ContactForm />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
