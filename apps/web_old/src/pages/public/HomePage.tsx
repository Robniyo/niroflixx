import { useState } from 'react';
import { Search } from 'lucide-react';

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="pt-32 pb-16">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-3xl font-bold">Home Page Works</h1>
        <p>Search bar below:</p>
        <input 
          type="text" 
          value={searchQuery} 
          onChange={(e) => setSearchQuery(e.target.value)} 
          className="border p-2 mt-4"
        />
      </div>
    </div>
  );
}