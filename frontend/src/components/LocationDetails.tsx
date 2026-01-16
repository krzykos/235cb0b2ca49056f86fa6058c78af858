import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import {
  API_BASE,
  type InventoryData,
  type LocationData,
  type TransferInventoryRequest,
} from "../model";
import { TransferForm } from "./TransferForm";

const LocationDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [location, setLocation] = useState<LocationData | undefined>(undefined);
  const [inventory, setInventory] = useState<InventoryData[] | undefined>(
    undefined
  );
  const [locationLoading, setLocationLoading] = useState<boolean>(true);
  const [inventoryLoading, setInventoryLoading] = useState<boolean>(true);
  const [transferItemId, setTransferItemId] = useState<string | undefined>(
    undefined
  );

  useEffect(() => {
    fetch(`${API_BASE}/locations/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setLocation(data);
        setLocationLoading(false);
      })
      .catch((err) => console.error("Error fetching detail:", err));
  }, [id]);

  useEffect(() => {
    fetch(`${API_BASE}/locations/${id}/inventory`)
      .then((res) => res.json())
      .then((data) => {
        setInventory(data);
        setInventoryLoading(false);
      })
      .catch((err) => console.error("Error fetching detail:", err));
  }, [id]);

  const transferLine = useMemo(() => {
    return inventory?.find(({ itemId }) => itemId === transferItemId);
  }, [inventory, transferItemId]);

  const transferSubmit = useCallback(
    async (request: TransferInventoryRequest) => {
      console.log(request);
      const { sourceLocationId, ...body } = request;
      const response = await fetch(
        `${API_BASE}/locations/${sourceLocationId}/inventory/transfer`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      // const result = await response.json();
      setTransferItemId(undefined);
      setInventory((inventory) =>
        inventory?.map((line) =>
          line.itemId === request.itemId
            ? { ...line, quantity: line.quantity - request.quantity }
            : line
        )
      );
    },
    []
  );

  if (locationLoading || inventoryLoading)
    return <div>Loading location details...</div>;
  if (!location || !inventory) return <div>Location not found.</div>;

  return (
    <div>
      <Link to="/">← Back</Link>
      <h1>{location.name}</h1>
      <ul>
        {inventory.map((line) => (
          <li key={line.itemId}>
            <span
              style={{
                display: "inline-block",
                padding: "5px",
              }}
            >
              {line.itemName} {line.quantity}{" "}
            </span>
            {transferItemId && line.quantity > 0 ? (
              ""
            ) : (
              <button onClick={() => setTransferItemId(line.itemId)}>»</button>
            )}
          </li>
        ))}
      </ul>
      <TransferForm
        key={transferItemId}
        locationId={id}
        itemId={transferItemId}
        itemName={transferLine?.itemName}
        maxQuantity={transferLine?.quantity}
        submit={transferSubmit}
        cancel={() => setTransferItemId(undefined)}
      />
    </div>
  );
};

export { LocationDetail };
