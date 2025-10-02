import Materials from './pages/Materials';
import { CatalogsProvider } from './contexts/CatalogsContext';
import './App.css';

function App() {
  return (
    <div className="App">
      <CatalogsProvider>
        <Materials />
      </CatalogsProvider>
    </div>
  );
}

export default App;
