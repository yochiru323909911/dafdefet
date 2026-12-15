import { useEffect, useState } from 'react';

function App() {
  const [apiMessage, setApiMessage] = useState('Checking the API...');

  useEffect(() => {
    let active = true;

    fetch('/api/health')
      .then((response) => {
        if (!response.ok) {
          throw new Error(`API request failed with status ${response.status}`);
        }

        return response.json();
      })
      .then((data) => {
        if (active) {
          setApiMessage(data.message);
        }
      })
      .catch((error) => {
        if (active) {
          setApiMessage(`Could not connect to the API: ${error.message}`);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="welcome">
      <p className="eyebrow">Dafdafet</p>
      <h1>Hello World</h1>
      <p className="description">
        Your book-sharing app is ready to get started.
      </p>
      <div className="api-status" role="status">
        {apiMessage}
      </div>
    </main>
  );
}

export default App;