import { Room, type RoomData } from "./Room";

/**
 * Jenis kamar Executive Suite dengan ruang dan fasilitas premium.
 */
export class ExecutiveSuite extends Room {
  constructor() {
    const data: RoomData = {
      name: "Executive Suite",
      img: "/img/suite.jpg",
      cap: "3 guests",
      price: 3200000,
      size: "62 m²",
    };

    super(data);
  }

  // Implementasi fasilitas khusus Executive Suite.
  getAmenities(): string[] {
    return ["Separate lounge", "Lounge access", "Bathtub"];
  }
}
