export interface Booking {
  id?: number;
  guestName: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  specialRequest?: string | null;
  status?: string;
}