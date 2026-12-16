import type { Room } from "./Room";

/**
 * Menyimpan data pemesanan kamar dan menghitung biaya reservasi.
 */
export class Booking {
  private readonly room: Room;
  private readonly nights: number;
  private readonly guestName: string;

  constructor(room: Room, nights: number, guestName: string) {
    // Memastikan jumlah malam berupa bilangan bulat minimal satu.
    if (!Number.isInteger(nights) || nights < 1) {
      throw new Error("Jumlah malam minimal satu.");
    }

    // Nama tamu tidak boleh kosong.
    if (!guestName.trim()) {
      throw new Error("Nama tamu wajib diisi.");
    }

    this.room = room;
    this.nights = nights;
    this.guestName = guestName.trim();
  }

  // Menghitung harga kamar sebelum biaya tambahan.
  get subtotal(): number {
    return this.room.price * this.nights;
  }

  // Menghitung biaya layanan sebesar 10%.
  get serviceCharge(): number {
    return Math.round(this.subtotal * 0.10);
  }

  // Menghitung pajak sebesar 11%.
  get tax(): number {
    return Math.round(this.subtotal * 0.11);
  }

  // Menghasilkan total pembayaran reservasi.
  get total(): number {
    return this.subtotal + this.serviceCharge + this.tax;
  }

  // Getter untuk data tamu dan kamar yang dipesan.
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
