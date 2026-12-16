import { Room, type RoomData } from "./Room";

/**
 * Jenis kamar Family Premier untuk kebutuhan keluarga.
 */
export class FamilyRoom extends Room {
  constructor() {
    const data: RoomData = {
      name: "Family Premier",
      img: "/img/family.jpg",
      cap: "4 guests",
      price: 2650000,
      size: "58 m²",
    };

    super(data);
  }

  // Implementasi fasilitas khusus Family Premier.
  getAmenities(): string[] {
    return ["Two queen beds", "Garden terrace", "Breakfast"];
  }
}
