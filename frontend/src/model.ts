export interface LocationData {
  id: string;
  name: string;
}

export interface InventoryData {
  id: string;
  locationId: string;
  locationName: string;
  itemId: string;
  itemName: string;
  quantity: number;
}

export interface TransferInventoryRequest {
  itemId: string;
  sourceLocationId: string;
  targetLocationId: string;
  quantity: number;
}

export const API_BASE = "http://localhost:8000";
