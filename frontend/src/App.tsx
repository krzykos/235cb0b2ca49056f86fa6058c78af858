import { BrowserRouter, Route, Routes } from "react-router";

import "./App.css";
import { LocationList } from "./components/LocationList";
import { LocationDetail } from "./components/LocationDetails";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LocationList />} />
        <Route path="/locations/:id" element={<LocationDetail />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
