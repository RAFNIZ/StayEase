import { Room, type RoomData } from "./Room";

export class DeluxeRoom extends Room {
  constructor() {
    const data: RoomData = {
      name: "Deluxe King",
      img: "/img/deluxe.jpg",
      cap: "2 guests",
      price: 1850000,
      size: "36 m²",
    };

    super(data);
  }

  getAmenities(): string[] {
    return ["King bed", "Free Wi-Fi", "Rain shower"];
  }
}
