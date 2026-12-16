import type { Room } from "./Room";

export class Booking {
  private readonly room: Room;
  private readonly nights: number;
  private readonly guestName: string;

  constructor(room: Room, nights: number, guestName: string) {
    if (!Number.isInteger(nights) || nights < 1) {
      throw new Error("Jumlah malam minimal satu.");
    }

    if (!guestName.trim()) {
      throw new Error("Nama tamu wajib diisi.");
    }

    this.room = room;
    this.nights = nights;
    this.guestName = guestName.trim();
  }

  get subtotal(): number {
    return this.room.price * this.nights;
  }

  get serviceCharge(): number {
    return Math.round(this.subtotal * 0.10);
  }

  get tax(): number {
    return Math.round(this.subtotal * 0.11);
  }

  get total(): number {
    return this.subtotal + this.serviceCharge + this.tax;
  }

  get guest(): string {
    return this.guestName;
  }

  get selectedRoom(): Room {
    return this.room;
  }

  get totalNights(): number {
    return this.nights;
  }
}
