import type { NextApiRequest, NextApiResponse } from 'next';

// Enable CORS for Angular app
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Return a simple HTML page that loads and renders the React component
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Form Component</title>
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <style>
    body { margin: 0; padding: 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
  </style>
</head>
<body>
  <div id="form-root"></div>
  <script>
    // Simple form component
    const Form = () => {
      const [formData, setFormData] = React.useState({ name: '', email: '', message: '' });
      const [submitted, setSubmitted] = React.useState(false);

      const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
      };

      const handleSubmit = (e) => {
        e.preventDefault();
        console.log('Form submitted:', formData);
        setSubmitted(true);
        setTimeout(() => {
          setSubmitted(false);
          setFormData({ name: '', email: '', message: '' });
        }, 2000);
      };

      return React.createElement('div', { style: { maxWidth: '600px', margin: '0 auto', padding: '2rem', background: '#fff', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' } },
        React.createElement('h2', { style: { fontSize: '1.5rem', fontWeight: 600, marginBottom: '1.5rem', textAlign: 'center' } }, 'Contact Form'),
        submitted
          ? React.createElement('div', { style: { padding: '2rem', textAlign: 'center', background: '#d1fae5', border: '1px solid #10b981', borderRadius: '6px', color: '#065f46' } },
              React.createElement('p', { style: { margin: 0, fontWeight: 500 } }, 'Thank you! Your form has been submitted successfully.')
            )
          : React.createElement('form', { onSubmit: handleSubmit, style: { display: 'flex', flexDirection: 'column', gap: '1.25rem' } },
              React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '0.5rem' } },
                React.createElement('label', { htmlFor: 'name', style: { fontSize: '0.875rem', fontWeight: 500, color: '#374151' } }, 'Name'),
                React.createElement('input', {
                  type: 'text',
                  id: 'name',
                  name: 'name',
                  value: formData.name,
                  onChange: handleChange,
                  required: true,
                  style: { padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '1rem' },
                  placeholder: 'Enter your name'
                })
              ),
              React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '0.5rem' } },
                React.createElement('label', { htmlFor: 'email', style: { fontSize: '0.875rem', fontWeight: 500, color: '#374151' } }, 'Email'),
                React.createElement('input', {
                  type: 'email',
                  id: 'email',
                  name: 'email',
                  value: formData.email,
                  onChange: handleChange,
                  required: true,
                  style: { padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '1rem' },
                  placeholder: 'Enter your email'
                })
              ),
              React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '0.5rem' } },
                React.createElement('label', { htmlFor: 'message', style: { fontSize: '0.875rem', fontWeight: 500, color: '#374151' } }, 'Message'),
                React.createElement('textarea', {
                  id: 'message',
                  name: 'message',
                  value: formData.message,
                  onChange: handleChange,
                  required: true,
                  rows: 5,
                  style: { padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '1rem', resize: 'vertical', minHeight: '120px' },
                  placeholder: 'Enter your message'
                })
              ),
              React.createElement('button', {
                type: 'submit',
                style: {
                  padding: '0.75rem 1.5rem',
                  background: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '1rem',
                  fontWeight: 500,
                  cursor: 'pointer'
                }
              }, 'Submit')
            )
      );
    };

    // Render the component
    const root = ReactDOM.createRoot(document.getElementById('form-root'));
    root.render(React.createElement(Form));
  </script>
</body>
</html>
  `;

  res.setHeader('Content-Type', 'text/html');
  return res.status(200).send(html);
}

