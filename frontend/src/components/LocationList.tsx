import { Link } from "react-router";
import { API_BASE, type LocationData } from "../model";
import { useEffect, useState } from "react";

const LocationList = () => {
  const [locations, setLocations] = useState<LocationData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetch(`${API_BASE}/locations`)
      .then((res) => res.json())
      .then((data) => {
        setLocations(data);
        setLoading(false);
      })
      .catch((err) => console.error("Error fetching list:", err));
  }, []);

  if (loading) return <div>Loading list...</div>;

  return (
    <div>
      <h1>Locations</h1>
      <ul>
        {locations.map((loc) => (
          <li key={loc.id}>
            <Link to={`/locations/${loc.id}`}>{loc.name}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export { LocationList };
