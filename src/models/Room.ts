/**
 * Data dasar yang dibutuhkan untuk membentuk sebuah objek kamar.
 */
export type RoomData = {
  name: string;
  img: string;
  cap: string;
  price: number;
  size: string;
};

/**
 * Class abstrak yang menjadi dasar seluruh jenis kamar StayEase.
 * Atribut dibuat private agar hanya dapat diakses melalui getter.
 */
export abstract class Room {
  private readonly _name: string;
  private readonly _img: string;
  private readonly _cap: string;
  private readonly _price: number;
  private readonly _size: string;

  constructor(data: RoomData) {
    this._name = data.name;
    this._img = data.img;
    this._cap = data.cap;
    this._price = data.price;
    this._size = data.size;
  }

  // Getter menyediakan akses terkontrol ke data kamar.
  get name(): string { return this._name; }
  get img(): string { return this._img; }
  get cap(): string { return this._cap; }
  get price(): number { return this._price; }
  get size(): string { return this._size; }

  /**
   * Setiap class turunan wajib menyediakan fasilitasnya sendiri.
   * Method ini menjadi dasar penerapan polymorphism.
   */
  abstract getAmenities(): string[];

  // Getter ini meneruskan pemanggilan ke implementasi class turunan.
  get am(): string[] {
    return this.getAmenities();
  }
}
