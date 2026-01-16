import { useCallback, useEffect, useState } from "react";
import {
  API_BASE,
  type LocationData,
  type TransferInventoryRequest,
} from "../model";

type Props = {
  locationId: string | undefined;
  itemId: string | undefined;
  itemName: string | undefined;
  maxQuantity: number | undefined;
  submit: (request: TransferInventoryRequest) => Promise<void>;
  cancel: () => void;
};

const TransferForm = ({
  locationId,
  itemId,
  itemName,
  maxQuantity,
  submit,
  cancel,
}: Props) => {
  const [locations, setLocations] = useState<LocationData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [quantity, setQuantity] = useState<number>(1);
  const [destinationId, setDestionationId] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    fetch(`${API_BASE}/locations`)
      .then((res) => res.json())
      .then((data) => {
        setLocations(data);
        setLoading(false);
      })
      .catch((err) => console.error("Error fetching list:", err));
  }, []);

  const changeQuantity = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setQuantity(parseInt(e.target.value));
    },
    []
  );
  const changeDestinationId = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      setDestionationId(e.target.value);
    },
    []
  );
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitting(true);
      setError(undefined);
      try {
        if (itemId && locationId) {
          await submit({
            itemId,
            quantity,
            sourceLocationId: locationId,
            targetLocationId: destinationId,
          });
        }
      } catch (e) {
        console.error(e);
        setError("error!");
      } finally {
        setSubmitting(false);
      }
    },
    [locationId, itemId, quantity, destinationId, submit]
  );

  if (loading) return <div>Loading...</div>;

  if (!locationId || !itemId || !maxQuantity) return "";

  return (
    <form onSubmit={handleSubmit}>
      <h2>transfer</h2>
      <p>
        <label>item:</label>
        {itemName}
      </p>
      <p>
        <label>quantity:</label>
        <input
          type="number"
          name="quantity"
          value={quantity}
          min="1"
          max={maxQuantity + 2 /* tmp for validation tests */}
          onChange={changeQuantity}
        />
      </p>
      <p>
        <label>to location:</label>
        <select
          name="destination"
          value={destinationId}
          onChange={changeDestinationId}
        >
          <option key="" value=""></option>
          {locations
            .filter(({ id }) => id !== locationId)
            .map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
        </select>
      </p>
      {error ? <p className="error">{error}</p> : ""}
      <button type="submit" disabled={destinationId === "" || submitting}>
        Transfer
      </button>
      <button type="button" onClick={cancel}>
        Cancel
      </button>
    </form>
  );
};

export { TransferForm };
