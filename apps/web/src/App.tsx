import { BrowserRouter } from 'react-router-dom';
import HomePage from './pages/public/HomePage';

export default function App() {
  return (
    <BrowserRouter>
      <HomePage />
    </BrowserRouter>
  );
}